// Extension: genealogy
// Thin Copilot canvas adapter wired to the compiled TypeScript modules in ./dist/.
// extension.json declares the canvas and actions for on-demand loading.
// Keep this file free of npm dependencies on @microsoft/copilot-sdk so the standalone
// server (`npm start` / `npm stop`) runs without the Copilot extension host.

import { CanvasError, createCanvas, joinSession } from '@microsoft/copilot-sdk/extension'
import manifest from './extension.json' with { type: 'json' }
import { GenealogyError } from './dist/errors.js'
import { comparePeople, filterPeople, PEOPLE, resolvePerson } from './dist/genealogy.js'
import { GenealogyInstance } from './dist/server.js'
import { deriveDomainKey, GenealogyStore } from './dist/storage.js'

const [declaration] = manifest.canvases
const store = new GenealogyStore(declaration.id)
const instances = new Map()

function toCanvasError(error) {
  if (error instanceof CanvasError) return error
  if (error instanceof GenealogyError) {
    return new CanvasError(error.code, error.message)
  }
  throw error
}

function logToSession(ctx, message) {
  try {
    ctx?.session?.log?.(`[${declaration.id}] ${message}`)
  } catch {
    // ignore logging failures
  }
}

async function getOrCreateInstance(ctx) {
  const domainKey = deriveDomainKey(ctx.workingDirectory)
  let instance = instances.get(ctx.instanceId)
  if (instance && instance.domainKey !== domainKey) {
    await instance.stop()
    instances.delete(ctx.instanceId)
    instance = undefined
  }
  if (!instance) {
    instance = new GenealogyInstance({
      instanceId: ctx.instanceId,
      domainKey,
      store,
      log: (msg) => logToSession(ctx, msg),
    })
    instances.set(ctx.instanceId, instance)
  }
  return instance
}

function summarizeState(state) {
  const visible = filterPeople({
    branch: state.branch,
    search: state.search,
    showCollateral: state.showCollateral,
    tradition: state.tradition,
  })
  const selected = state.selectedPersonId ? resolvePerson(state.selectedPersonId) : null
  const cmp = comparePeople(state.comparePair[0], state.comparePair[1])
  return {
    viewMode: state.viewMode,
    branch: state.branch,
    tradition: state.tradition,
    search: state.search,
    showCollateral: state.showCollateral,
    selectedPerson: selected
      ? {
          id: selected.id,
          name: selected.name,
          vulgateName: selected.vulgateName,
          generation: selected.generation,
          branch: selected.branch,
          scripturalRef: selected.scripturalRef,
          nrsvTotal: selected.nrsvTotal,
          vulgateTotal: selected.vulgateTotal,
          notes: state.notes.filter((n) => n.personId === selected.id),
        }
      : null,
    comparison: 'error' in cmp ? null : cmp,
    counts: {
      totalFigures: PEOPLE.length,
      visibleFigures: visible.length,
      totalNotes: state.notes.length,
    },
    notes: state.notes,
    storageDir: store.dataDir,
  }
}

function wrapHandler(fn) {
  return async (ctx) => {
    try {
      return await fn(ctx)
    } catch (error) {
      throw toCanvasError(error)
    }
  }
}

const actionHandlers = {
  select_person: wrapHandler(async (ctx) => {
    const personId = ctx.input?.personId
    const person = resolvePerson(personId)
    if (!person) {
      throw new CanvasError(
        'PERSON_NOT_FOUND',
        `Could not find a biblical figure matching "${String(personId ?? '')}".`,
      )
    }
    const instance = await getOrCreateInstance(ctx)
    const { state } = await instance.applyViewUpdate({ selectedPersonId: person.id })
    return {
      selected: person,
      notes: state.notes.filter((n) => n.personId === person.id),
      counts: { totalNotes: state.notes.length },
    }
  }),

  set_view: wrapHandler(async (ctx) => {
    const input = ctx.input ?? {}
    const instance = await getOrCreateInstance(ctx)
    const { state } = await instance.applyViewUpdate({
      viewMode: input.viewMode,
      branch: input.branch,
      tradition: input.tradition,
      search: input.search,
      showCollateral: input.showCollateral,
    })
    return summarizeState(state)
  }),

  compare_people: wrapHandler(async (ctx) => {
    const { firstPersonId, secondPersonId } = ctx.input ?? {}
    const result = comparePeople(firstPersonId, secondPersonId)
    if ('error' in result) {
      throw new CanvasError('PERSON_NOT_FOUND', result.error)
    }
    const instance = await getOrCreateInstance(ctx)
    await instance.applyViewUpdate({ comparePair: [result.first.id, result.second.id] })
    return result
  }),

  add_note: wrapHandler(async (ctx) => {
    const { personId, text } = ctx.input ?? {}
    const instance = await getOrCreateInstance(ctx)
    const { state, result } = await instance.addNote(personId, text)
    return {
      note: result.note,
      person: { id: result.person.id, name: result.person.name },
      totalNotesForPerson: state.notes.filter((n) => n.personId === result.person.id).length,
      totalNotes: state.notes.length,
    }
  }),

  remove_note: wrapHandler(async (ctx) => {
    const { noteId } = ctx.input ?? {}
    const instance = await getOrCreateInstance(ctx)
    const { state, result } = await instance.removeNote(noteId)
    return {
      removed: result.removed,
      totalNotes: state.notes.length,
    }
  }),

  get_state: wrapHandler(async (ctx) => {
    const instance = await getOrCreateInstance(ctx)
    const state = await instance.reloadState()
    return summarizeState(state)
  }),

  reset_view: wrapHandler(async (ctx) => {
    const instance = await getOrCreateInstance(ctx)
    const { state } = await instance.reset(Boolean(ctx.input?.clearNotes))
    return summarizeState(state)
  }),
}

await joinSession({
  canvases: {
    definitions: [
      createCanvas({
        ...declaration,
        actions: declaration.actions.map((action) => {
          const handler = Object.hasOwn(actionHandlers, action.name)
            ? actionHandlers[action.name]
            : undefined
          if (typeof handler !== 'function') {
            throw new Error(`No handler for action "${action.name}" declared in extension.json`)
          }
          return { ...action, handler }
        }),
        open: async (ctx) => {
          try {
            const instance = await getOrCreateInstance(ctx)
            const url = await instance.start()
            const input = ctx.input && typeof ctx.input === 'object' ? ctx.input : {}
            const patch = {}
            if (input.viewMode !== undefined) patch.viewMode = input.viewMode
            if (input.branch !== undefined) patch.branch = input.branch
            if (input.tradition !== undefined) patch.tradition = input.tradition
            if (input.focusPerson !== undefined) {
              const person = resolvePerson(input.focusPerson)
              if (!person) {
                throw new CanvasError(
                  'PERSON_NOT_FOUND',
                  `Unknown focusPerson: ${String(input.focusPerson)}`,
                )
              }
              patch.selectedPersonId = person.id
            }
            if (Object.keys(patch).length > 0) {
              await instance.applyViewUpdate(patch)
            }
            return {
              title: declaration.displayName,
              url,
              status: 'Ready',
            }
          } catch (error) {
            throw toCanvasError(error)
          }
        },
        onClose: async (ctx) => {
          const instance = instances.get(ctx.instanceId)
          if (instance) {
            instances.delete(ctx.instanceId)
            await instance.stop()
          }
        },
      }),
    ],
  },
})

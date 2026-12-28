import {
  BRANCH_LABELS,
  DATASET_METADATA,
  PEOPLE,
  READING_GUIDE,
  comparePeople,
  filterPeople,
  resolvePerson,
} from './lib/genealogy.js'
import {
  STATE_FORMAT,
  STATE_VERSION,
  VALID_BRANCHES,
  VALID_TRADITIONS,
  VALID_VIEWS,
} from './lib/types.js'

const STORAGE_KEY = 'holy-agent-genealogy:state:v1'
const MAX_NOTE_LENGTH = 1000
const MAX_SEARCH_LENGTH = 120

function createDefaultState() {
  return {
    format: STATE_FORMAT,
    version: STATE_VERSION,
    domainKey: 'static-web',
    updatedAt: new Date().toISOString(),
    viewMode: 'tree',
    branch: 'all',
    tradition: 'nrsv-ce',
    search: '',
    showCollateral: true,
    selectedPersonId: 'jesus',
    comparePair: ['adam', 'jesus'],
    notes: [],
  }
}

function sanitizeState(raw) {
  const base = createDefaultState()
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base
  if (raw.format !== STATE_FORMAT || raw.version !== STATE_VERSION) return base

  const viewMode =
    typeof raw.viewMode === 'string' && VALID_VIEWS.has(raw.viewMode) ? raw.viewMode : base.viewMode
  const branch =
    typeof raw.branch === 'string' && VALID_BRANCHES.has(raw.branch) ? raw.branch : base.branch
  const tradition =
    typeof raw.tradition === 'string' && VALID_TRADITIONS.has(raw.tradition)
      ? raw.tradition
      : base.tradition
  const search = typeof raw.search === 'string' ? raw.search.slice(0, MAX_SEARCH_LENGTH) : ''
  const showCollateral =
    typeof raw.showCollateral === 'boolean' ? raw.showCollateral : base.showCollateral

  let selectedPersonId = base.selectedPersonId
  if (raw.selectedPersonId === null) {
    selectedPersonId = null
  } else if (typeof raw.selectedPersonId === 'string') {
    const resolved = resolvePerson(raw.selectedPersonId)
    selectedPersonId = resolved ? resolved.id : base.selectedPersonId
  }

  let comparePair = base.comparePair
  if (Array.isArray(raw.comparePair) && raw.comparePair.length === 2) {
    const first = resolvePerson(raw.comparePair[0])
    const second = resolvePerson(raw.comparePair[1])
    if (first && second) comparePair = [first.id, second.id]
  }

  const notes = Array.isArray(raw.notes)
    ? raw.notes
        .filter(
          (n) =>
            n &&
            typeof n === 'object' &&
            typeof n.id === 'string' &&
            typeof n.personId === 'string' &&
            typeof n.text === 'string' &&
            typeof n.createdAt === 'string',
        )
        .map((n) => ({
          id: n.id,
          personId: n.personId,
          text: n.text.slice(0, MAX_NOTE_LENGTH),
          createdAt: n.createdAt,
        }))
    : []

  return {
    format: STATE_FORMAT,
    version: STATE_VERSION,
    domainKey: 'static-web',
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : base.updatedAt,
    viewMode,
    branch,
    tradition,
    search,
    showCollateral,
    selectedPersonId,
    comparePair,
    notes,
  }
}

function readStoredState() {
  try {
    const text = window.localStorage.getItem(STORAGE_KEY)
    if (!text) return createDefaultState()
    return sanitizeState(JSON.parse(text))
  } catch {
    return createDefaultState()
  }
}

function writeStoredState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore storage quota / privacy-mode errors and keep in-memory state
  }
}

function buildPayload(state) {
  const filtered = filterPeople({
    branch: state.branch,
    search: state.search,
    showCollateral: state.showCollateral,
    tradition: state.tradition,
  })
  const selected = state.selectedPersonId ? resolvePerson(state.selectedPersonId) : null
  const comparison = comparePeople(state.comparePair[0], state.comparePair[1])
  return {
    state,
    metadata: DATASET_METADATA,
    branchLabels: BRANCH_LABELS,
    readingGuide: READING_GUIDE,
    people: PEOPLE,
    filteredIds: filtered.map((p) => p.id),
    selectedPerson: selected,
    comparison: 'error' in comparison ? null : comparison,
    counts: {
      total: PEOPLE.length,
      visible: filtered.length,
      covenant: PEOPLE.filter((p) => p.isCovenantLine).length,
      notes: state.notes.length,
    },
  }
}

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().slice(0, 8)
  }
  return Math.random().toString(36).slice(2, 10)
}

export function createClient({ onError = () => {} } = {}) {
  let state = readStoredState()

  function fail(message) {
    onError(message)
    throw new Error(message)
  }

  function commit(next) {
    state = { ...next, updatedAt: new Date().toISOString() }
    writeStoredState(state)
    return buildPayload(state)
  }

  function applyPatch(patch) {
    const draft = structuredClone(state)
    if (patch.viewMode !== undefined) {
      if (typeof patch.viewMode !== 'string' || !VALID_VIEWS.has(patch.viewMode)) {
        fail(`Invalid viewMode: ${String(patch.viewMode)}`)
      }
      draft.viewMode = patch.viewMode
    }
    if (patch.branch !== undefined) {
      if (typeof patch.branch !== 'string' || !VALID_BRANCHES.has(patch.branch)) {
        fail(`Invalid branch: ${String(patch.branch)}`)
      }
      draft.branch = patch.branch
    }
    if (patch.tradition !== undefined) {
      if (typeof patch.tradition !== 'string' || !VALID_TRADITIONS.has(patch.tradition)) {
        fail(`Invalid tradition: ${String(patch.tradition)}`)
      }
      draft.tradition = patch.tradition
    }
    if (patch.search !== undefined) {
      if (typeof patch.search !== 'string') {
        fail('search must be a string.')
      }
      draft.search = patch.search.slice(0, MAX_SEARCH_LENGTH)
    }
    if (patch.showCollateral !== undefined) {
      if (typeof patch.showCollateral !== 'boolean') {
        fail('showCollateral must be a boolean.')
      }
      draft.showCollateral = patch.showCollateral
    }
    if (patch.selectedPersonId !== undefined) {
      if (patch.selectedPersonId === null) {
        draft.selectedPersonId = null
      } else {
        const person = resolvePerson(String(patch.selectedPersonId))
        if (!person) {
          fail(`Unknown biblical figure: ${String(patch.selectedPersonId)}`)
        }
        draft.selectedPersonId = person.id
      }
    }
    if (patch.comparePair !== undefined) {
      if (!Array.isArray(patch.comparePair) || patch.comparePair.length !== 2) {
        fail('comparePair must contain exactly two person IDs.')
      }
      const first = resolvePerson(String(patch.comparePair[0]))
      const second = resolvePerson(String(patch.comparePair[1]))
      if (!first || !second) {
        fail('One or both figures in comparePair could not be found.')
      }
      draft.comparePair = [first.id, second.id]
    }
    return commit(draft)
  }

  return {
    async loadState() {
      state = readStoredState()
      return buildPayload(state)
    },
    async updateView(patch) {
      return applyPatch(patch)
    },
    async setComparePair(firstPersonId, secondPersonId) {
      return applyPatch({ comparePair: [firstPersonId, secondPersonId] })
    },
    async addNote(personId, text) {
      const person = resolvePerson(typeof personId === 'string' ? personId : '')
      if (!person) {
        fail(`Unknown biblical figure: ${String(personId)}`)
      }
      if (typeof text !== 'string' || text.trim().length === 0) {
        fail('Note text must be a non-empty string.')
      }
      const trimmed = text.trim()
      if (trimmed.length > MAX_NOTE_LENGTH) {
        fail(`Note text must be at most ${MAX_NOTE_LENGTH} characters.`)
      }
      const note = {
        id: generateId(),
        personId: person.id,
        text: trimmed,
        createdAt: new Date().toISOString(),
      }
      const draft = structuredClone(state)
      draft.notes.unshift(note)
      draft.selectedPersonId = person.id
      return { ...commit(draft), createdNote: note }
    },
    async deleteNote(noteId) {
      if (typeof noteId !== 'string' || noteId.trim().length === 0) {
        fail('noteId must be a non-empty string.')
      }
      const draft = structuredClone(state)
      const idx = draft.notes.findIndex((n) => n.id === noteId.trim())
      if (idx === -1) {
        fail(`No study note found with ID "${noteId}".`)
      }
      draft.notes.splice(idx, 1)
      return commit(draft)
    },
    async resetState(clearNotes = false) {
      const next = createDefaultState()
      if (!clearNotes) {
        next.notes = state.notes
      }
      return commit(next)
    },
    subscribe(onUpdate) {
      const handleStorage = (event) => {
        if (event.key !== STORAGE_KEY) return
        state = readStoredState()
        onUpdate(buildPayload(state))
      }
      window.addEventListener('storage', handleStorage)
      return () => window.removeEventListener('storage', handleStorage)
    },
  }
}

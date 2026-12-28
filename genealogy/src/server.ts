import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { GenealogyError } from './errors.js'
import {
  BRANCH_LABELS,
  DATASET_METADATA,
  PEOPLE,
  READING_GUIDE,
  comparePeople,
  filterPeople,
  resolvePerson,
} from './genealogy.js'
import type { GenealogyStore } from './storage.js'
import {
  VALID_BRANCHES,
  VALID_TRADITIONS,
  VALID_VIEWS,
  type ApiPayload,
  type BranchFilter,
  type GenealogyState,
  type Person,
  type StudyNote,
  type Tradition,
  type ViewMode,
} from './types.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC_DIR = path.join(__dirname, '..', 'public')

const MAX_BODY_BYTES = 16 * 1024
const MAX_NOTE_LENGTH = 1000
const MAX_SEARCH_LENGTH = 120

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ')

const STATIC_FILES = new Map<string, { file: string; type: string }>([
  ['/', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/index.html', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/styles.css', { file: 'styles.css', type: 'text/css; charset=utf-8' }],
  ['/app.js', { file: 'app.js', type: 'text/javascript; charset=utf-8' }],
  ['/api.js', { file: 'api.js', type: 'text/javascript; charset=utf-8' }],
])

function setSecurityHeaders(res: ServerResponse): void {
  res.setHeader('Content-Security-Policy', CSP)
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('Cache-Control', 'no-store')
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  setSecurityHeaders(res)
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = []
  let total = 0
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    total += buf.length
    if (total > MAX_BODY_BYTES) {
      throw new GenealogyError('PAYLOAD_TOO_LARGE', 'Request body exceeds maximum size.')
    }
    chunks.push(buf)
  }
  if (total === 0) return {}
  try {
    const parsed: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Expected JSON object')
    }
    return parsed as Record<string, unknown>
  } catch {
    throw new GenealogyError('INVALID_JSON', 'Request body must be a valid JSON object.')
  }
}

function isAllowedOrigin(req: IncomingMessage, expectedOrigin: string): boolean {
  const origin = req.headers.origin
  if (!origin) return true
  return origin === expectedOrigin
}

export function buildPayload(state: GenealogyState): ApiPayload {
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

export interface GenealogyInstanceOptions {
  instanceId: string
  domainKey: string
  store: GenealogyStore
  log?: (message: string) => void
  port?: number
  host?: string
}

export interface ViewUpdatePatch {
  viewMode?: unknown
  branch?: unknown
  tradition?: unknown
  search?: unknown
  showCollateral?: unknown
  selectedPersonId?: unknown
  comparePair?: unknown
}

export class GenealogyInstance {
  public readonly instanceId: string
  public readonly domainKey: string
  public readonly store: GenealogyStore
  private readonly log: (message: string) => void
  private readonly host: string
  private readonly preferredPort: number
  private state: GenealogyState | null = null
  private server: Server | null = null
  private url: string | null = null
  private readonly sseClients = new Set<ServerResponse>()
  private writeChain: Promise<unknown> = Promise.resolve()

  constructor({
    instanceId,
    domainKey,
    store,
    log,
    port = 0,
    host = '127.0.0.1',
  }: GenealogyInstanceOptions) {
    this.instanceId = instanceId
    this.domainKey = domainKey
    this.store = store
    this.log = typeof log === 'function' ? log : () => {}
    this.preferredPort = port
    this.host = host
  }

  getUrl(): string | null {
    return this.url
  }

  getPort(): number | null {
    if (!this.server) return null
    const address = this.server.address()
    return typeof address === 'object' && address ? address.port : null
  }

  async reloadState(): Promise<GenealogyState> {
    this.state = await this.store.load(this.domainKey)
    return this.state
  }

  private async mutate<T>(
    updater: (draft: GenealogyState) => T | Promise<T>,
  ): Promise<{ state: GenealogyState; result: T }> {
    let result!: T
    const run = async (): Promise<GenealogyState> => {
      const current = await this.store.load(this.domainKey)
      const draft = structuredClone(current)
      result = await updater(draft)
      const saved = await this.store.save(this.domainKey, draft)
      this.state = saved
      this.broadcastState()
      return saved
    }
    const chained = this.writeChain.then(run, run)
    this.writeChain = chained.catch(() => {})
    await chained
    return { state: this.state!, result }
  }

  broadcastState(): void {
    if (this.sseClients.size === 0 || !this.state) return
    const data = `event: state\ndata: ${JSON.stringify(buildPayload(this.state))}\n\n`
    for (const client of this.sseClients) {
      try {
        client.write(data)
      } catch {
        this.sseClients.delete(client)
      }
    }
  }

  async applyViewUpdate(patch: ViewUpdatePatch): Promise<{ state: GenealogyState }> {
    const { state } = await this.mutate((draft) => {
      if (patch.viewMode !== undefined) {
        if (typeof patch.viewMode !== 'string' || !VALID_VIEWS.has(patch.viewMode)) {
          throw new GenealogyError('INVALID_INPUT', `Invalid viewMode: ${String(patch.viewMode)}`)
        }
        draft.viewMode = patch.viewMode as ViewMode
      }
      if (patch.branch !== undefined) {
        if (typeof patch.branch !== 'string' || !VALID_BRANCHES.has(patch.branch)) {
          throw new GenealogyError('INVALID_INPUT', `Invalid branch: ${String(patch.branch)}`)
        }
        draft.branch = patch.branch as BranchFilter
      }
      if (patch.tradition !== undefined) {
        if (typeof patch.tradition !== 'string' || !VALID_TRADITIONS.has(patch.tradition)) {
          throw new GenealogyError('INVALID_INPUT', `Invalid tradition: ${String(patch.tradition)}`)
        }
        draft.tradition = patch.tradition as Tradition
      }
      if (patch.search !== undefined) {
        if (typeof patch.search !== 'string') {
          throw new GenealogyError('INVALID_INPUT', 'search must be a string.')
        }
        draft.search = patch.search.slice(0, MAX_SEARCH_LENGTH)
      }
      if (patch.showCollateral !== undefined) {
        if (typeof patch.showCollateral !== 'boolean') {
          throw new GenealogyError('INVALID_INPUT', 'showCollateral must be a boolean.')
        }
        draft.showCollateral = patch.showCollateral
      }
      if (patch.selectedPersonId !== undefined) {
        if (patch.selectedPersonId === null) {
          draft.selectedPersonId = null
        } else {
          const person = resolvePerson(String(patch.selectedPersonId))
          if (!person) {
            throw new GenealogyError(
              'PERSON_NOT_FOUND',
              `Unknown biblical figure: ${String(patch.selectedPersonId)}`,
            )
          }
          draft.selectedPersonId = person.id
        }
      }
      if (patch.comparePair !== undefined) {
        if (!Array.isArray(patch.comparePair) || patch.comparePair.length !== 2) {
          throw new GenealogyError(
            'INVALID_INPUT',
            'comparePair must contain exactly two person IDs.',
          )
        }
        const first = resolvePerson(String(patch.comparePair[0]))
        const second = resolvePerson(String(patch.comparePair[1]))
        if (!first || !second) {
          throw new GenealogyError(
            'PERSON_NOT_FOUND',
            'One or both figures in comparePair could not be found.',
          )
        }
        draft.comparePair = [first.id, second.id]
      }
    })
    return { state }
  }

  async addNote(
    personId: unknown,
    text: unknown,
  ): Promise<{ state: GenealogyState; result: { note: StudyNote; person: Person } }> {
    const person = resolvePerson(typeof personId === 'string' ? personId : '')
    if (!person) {
      throw new GenealogyError('PERSON_NOT_FOUND', `Unknown biblical figure: ${String(personId)}`)
    }
    if (typeof text !== 'string' || text.trim().length === 0) {
      throw new GenealogyError('INVALID_INPUT', 'Note text must be a non-empty string.')
    }
    const trimmed = text.trim()
    if (trimmed.length > MAX_NOTE_LENGTH) {
      throw new GenealogyError(
        'INVALID_INPUT',
        `Note text must be at most ${MAX_NOTE_LENGTH} characters.`,
      )
    }
    return this.mutate((draft) => {
      const note: StudyNote = {
        id: randomUUID().slice(0, 8),
        personId: person.id,
        text: trimmed,
        createdAt: new Date().toISOString(),
      }
      draft.notes.unshift(note)
      draft.selectedPersonId = person.id
      return { note, person }
    })
  }

  async removeNote(
    noteId: unknown,
  ): Promise<{ state: GenealogyState; result: { removed: StudyNote } }> {
    if (typeof noteId !== 'string' || noteId.trim().length === 0) {
      throw new GenealogyError('INVALID_INPUT', 'noteId must be a non-empty string.')
    }
    return this.mutate((draft) => {
      const idx = draft.notes.findIndex((n) => n.id === noteId.trim())
      if (idx === -1) {
        throw new GenealogyError('NOTE_NOT_FOUND', `No study note found with ID "${noteId}".`)
      }
      const [removed] = draft.notes.splice(idx, 1)
      return { removed: removed! }
    })
  }

  async reset(clearNotes = false): Promise<{ state: GenealogyState }> {
    const { state } = await this.mutate((draft) => {
      draft.viewMode = 'tree'
      draft.branch = 'all'
      draft.tradition = 'nrsv-ce'
      draft.search = ''
      draft.showCollateral = true
      draft.selectedPersonId = 'jesus'
      draft.comparePair = ['adam', 'jesus']
      if (clearNotes === true) {
        draft.notes = []
      }
    })
    return { state }
  }

  async handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const expectedOrigin = this.url ? new URL(this.url).origin : null
    if (expectedOrigin && !isAllowedOrigin(req, expectedOrigin)) {
      sendJson(res, 403, {
        error: 'FORBIDDEN_ORIGIN',
        message: 'Cross-origin requests are not permitted.',
      })
      return
    }
    const url = new URL(req.url || '/', expectedOrigin || 'http://127.0.0.1')
    const pathname = url.pathname
    const method = req.method || 'GET'

    try {
      if (method === 'GET' && STATIC_FILES.has(pathname)) {
        const entry = STATIC_FILES.get(pathname)!
        const content = await readFile(path.join(PUBLIC_DIR, entry.file))
        setSecurityHeaders(res)
        res.statusCode = 200
        res.setHeader('Content-Type', entry.type)
        res.end(content)
        return
      }

      if (method === 'GET' && pathname === '/api/state') {
        const state = await this.reloadState()
        sendJson(res, 200, buildPayload(state))
        return
      }

      if (method === 'GET' && pathname === '/api/events') {
        const state = await this.reloadState()
        setSecurityHeaders(res)
        res.statusCode = 200
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
        res.setHeader('Connection', 'keep-alive')
        res.flushHeaders?.()
        res.write(`event: state\ndata: ${JSON.stringify(buildPayload(state))}\n\n`)
        this.sseClients.add(res)
        const heartbeat = setInterval(() => {
          try {
            res.write(': ping\n\n')
          } catch {
            clearInterval(heartbeat)
            this.sseClients.delete(res)
          }
        }, 25000)
        req.on('close', () => {
          clearInterval(heartbeat)
          this.sseClients.delete(res)
        })
        return
      }

      if (method === 'POST' && pathname === '/api/view') {
        const body = await readJsonBody(req)
        const { state } = await this.applyViewUpdate(body)
        sendJson(res, 200, buildPayload(state))
        return
      }

      if (method === 'POST' && pathname === '/api/compare') {
        const body = await readJsonBody(req)
        const { state } = await this.applyViewUpdate({
          comparePair: [body.firstPersonId, body.secondPersonId],
        })
        sendJson(res, 200, buildPayload(state))
        return
      }

      if (method === 'POST' && pathname === '/api/notes') {
        const body = await readJsonBody(req)
        const { state, result } = await this.addNote(body.personId, body.text)
        sendJson(res, 201, { ...buildPayload(state), createdNote: result.note })
        return
      }

      if (method === 'DELETE' && pathname.startsWith('/api/notes/')) {
        const noteId = decodeURIComponent(pathname.slice('/api/notes/'.length))
        const { state } = await this.removeNote(noteId)
        sendJson(res, 200, buildPayload(state))
        return
      }

      if (method === 'POST' && pathname === '/api/reset') {
        const body = await readJsonBody(req)
        const { state } = await this.reset(Boolean(body.clearNotes))
        sendJson(res, 200, buildPayload(state))
        return
      }

      sendJson(res, 404, { error: 'NOT_FOUND', message: `Unknown route: ${method} ${pathname}` })
    } catch (error) {
      if (error instanceof GenealogyError) {
        const status =
          error.code === 'PERSON_NOT_FOUND' || error.code === 'NOTE_NOT_FOUND'
            ? 404
            : error.code === 'PAYLOAD_TOO_LARGE'
              ? 413
              : error.code === 'STORAGE_READ_FAILED' ||
                  error.code === 'STORAGE_WRITE_FAILED' ||
                  error.code === 'CORRUPT_STATE' ||
                  error.code === 'UNSUPPORTED_STATE_VERSION'
                ? 500
                : 400
        sendJson(res, status, { error: error.code, message: error.message })
        return
      }
      const err = error as Error
      this.log(`HTTP handler error: ${err?.message || String(error)}`)
      sendJson(res, 500, { error: 'INTERNAL_ERROR', message: 'Unexpected server error.' })
    }
  }

  async start(): Promise<string> {
    if (this.server && this.url) {
      await this.reloadState()
      this.broadcastState()
      return this.url
    }
    await this.reloadState()
    const server = createServer((req, res) => {
      this.handleRequest(req, res).catch(() => {
        if (!res.headersSent) {
          sendJson(res, 500, { error: 'INTERNAL_ERROR', message: 'Unexpected server error.' })
        }
      })
    })
    await new Promise<void>((resolve, reject) => {
      server.once('error', reject)
      server.listen(this.preferredPort, this.host, () => resolve())
    })
    const address = server.address()
    const port = typeof address === 'object' && address ? address.port : 0
    this.server = server
    this.url = `http://${this.host}:${port}/`
    return this.url
  }

  async stop(): Promise<void> {
    for (const client of this.sseClients) {
      try {
        client.end()
      } catch {
        // ignore
      }
    }
    this.sseClients.clear()
    if (this.server) {
      const srv = this.server
      this.server = null
      this.url = null
      await new Promise<void>((resolve) => srv.close(() => resolve()))
    }
  }
}

import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  CERTAINTY_LABELS,
  DATASET_METADATA,
  ERA_LABELS,
  GEOGRAPHY,
  GUIDE_ENTRIES,
  JOURNEY_ROUTES,
  PLACES,
  PRESET_BOUNDS,
  PRESET_LABELS,
  REGION_LABELS,
  comparePlaces,
  filterPlaces,
  getCountryCount,
  resolvePlace,
} from './catalog.js'
import { BiblicalMapError } from './errors.js'
import {
  VALID_CERTAINTIES,
  VALID_ERAS,
  VALID_PRESETS,
  VALID_REGIONS,
  VALID_TRADITIONS,
  VALID_VIEWS,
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
const STATIC_FILES = new Map([
  ['/', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/index.html', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/styles.css', { file: 'styles.css', type: 'text/css; charset=utf-8' }],
  ['/app.js', { file: 'app.js', type: 'text/javascript; charset=utf-8' }],
  ['/api.js', { file: 'api.js', type: 'text/javascript; charset=utf-8' }],
])
const VALID_ROUTE_IDS = new Set(JOURNEY_ROUTES.map((r) => r.id))
function setSecurityHeaders(res) {
  res.setHeader('Content-Security-Policy', CSP)
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('Cache-Control', 'no-store')
}
function sendJson(res, status, payload) {
  setSecurityHeaders(res)
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}
async function readJsonBody(req) {
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    total += buf.length
    if (total > MAX_BODY_BYTES) {
      throw new BiblicalMapError('PAYLOAD_TOO_LARGE', 'Request body exceeds maximum size.')
    }
    chunks.push(buf)
  }
  if (total === 0) return {}
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Expected JSON object')
    }
    return parsed
  } catch {
    throw new BiblicalMapError('INVALID_JSON', 'Request body must be a valid JSON object.')
  }
}
function isAllowedOrigin(req, expectedOrigin) {
  const origin = req.headers.origin
  if (!origin) return true
  return origin === expectedOrigin
}
export function buildPayload(state) {
  const filtered = filterPlaces({
    era: state.era,
    region: state.region,
    certainty: state.certainty,
    tradition: state.tradition,
    search: state.search,
  })
  const selected = state.selectedPlaceId ? resolvePlace(state.selectedPlaceId) : null
  const comparison = comparePlaces(state.comparePair[0], state.comparePair[1])
  return {
    state,
    metadata: DATASET_METADATA,
    eraLabels: ERA_LABELS,
    regionLabels: REGION_LABELS,
    certaintyLabels: CERTAINTY_LABELS,
    presetLabels: PRESET_LABELS,
    presetBounds: PRESET_BOUNDS,
    guideEntries: GUIDE_ENTRIES,
    geography: GEOGRAPHY,
    places: PLACES,
    routes: JOURNEY_ROUTES,
    filteredIds: filtered.map((p) => p.id),
    selectedPlace: selected,
    comparison: 'error' in comparison ? null : comparison,
    counts: {
      total: PLACES.length,
      visible: filtered.length,
      verified: PLACES.filter((p) => p.certainty === 'verified').length,
      notes: state.notes.length,
      countries: getCountryCount(),
    },
  }
}
export class BiblicalMapInstance {
  instanceId
  domainKey
  store
  log
  host
  preferredPort
  state = null
  server = null
  url = null
  sseClients = new Set()
  writeChain = Promise.resolve()
  constructor({ instanceId, domainKey, store, log, port = 0, host = '127.0.0.1' }) {
    this.instanceId = instanceId
    this.domainKey = domainKey
    this.store = store
    this.log = typeof log === 'function' ? log : () => {}
    this.preferredPort = port
    this.host = host
  }
  getUrl() {
    return this.url
  }
  getPort() {
    if (!this.server) return null
    const address = this.server.address()
    return typeof address === 'object' && address ? address.port : null
  }
  async reloadState() {
    this.state = await this.store.load(this.domainKey)
    return this.state
  }
  async mutate(updater) {
    let result
    const run = async () => {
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
    return { state: this.state, result }
  }
  broadcastState() {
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
  async applyViewUpdate(patch) {
    const { state } = await this.mutate((draft) => {
      if (patch.viewMode !== undefined) {
        if (typeof patch.viewMode !== 'string' || !VALID_VIEWS.has(patch.viewMode)) {
          throw new BiblicalMapError('INVALID_INPUT', `Invalid viewMode: ${String(patch.viewMode)}`)
        }
        draft.viewMode = patch.viewMode
      }
      if (patch.era !== undefined) {
        if (typeof patch.era !== 'string' || !VALID_ERAS.has(patch.era)) {
          throw new BiblicalMapError('INVALID_INPUT', `Invalid era: ${String(patch.era)}`)
        }
        draft.era = patch.era
      }
      if (patch.region !== undefined) {
        if (typeof patch.region !== 'string' || !VALID_REGIONS.has(patch.region)) {
          throw new BiblicalMapError('INVALID_INPUT', `Invalid region: ${String(patch.region)}`)
        }
        draft.region = patch.region
      }
      if (patch.certainty !== undefined) {
        if (typeof patch.certainty !== 'string' || !VALID_CERTAINTIES.has(patch.certainty)) {
          throw new BiblicalMapError(
            'INVALID_INPUT',
            `Invalid certainty: ${String(patch.certainty)}`,
          )
        }
        draft.certainty = patch.certainty
      }
      if (patch.tradition !== undefined) {
        if (typeof patch.tradition !== 'string' || !VALID_TRADITIONS.has(patch.tradition)) {
          throw new BiblicalMapError(
            'INVALID_INPUT',
            `Invalid tradition: ${String(patch.tradition)}`,
          )
        }
        draft.tradition = patch.tradition
      }
      if (patch.preset !== undefined) {
        if (typeof patch.preset !== 'string' || !VALID_PRESETS.has(patch.preset)) {
          throw new BiblicalMapError('INVALID_INPUT', `Invalid preset: ${String(patch.preset)}`)
        }
        draft.preset = patch.preset
      }
      if (patch.activeRouteId !== undefined) {
        if (patch.activeRouteId === null || patch.activeRouteId === '') {
          draft.activeRouteId = null
        } else if (
          typeof patch.activeRouteId !== 'string' ||
          !VALID_ROUTE_IDS.has(patch.activeRouteId)
        ) {
          throw new BiblicalMapError(
            'INVALID_INPUT',
            `Unknown route ID: ${String(patch.activeRouteId)}`,
          )
        } else {
          draft.activeRouteId = patch.activeRouteId
        }
      }
      if (patch.showRoutes !== undefined) {
        if (typeof patch.showRoutes !== 'boolean') {
          throw new BiblicalMapError('INVALID_INPUT', 'showRoutes must be a boolean.')
        }
        draft.showRoutes = patch.showRoutes
      }
      if (patch.showModernLabels !== undefined) {
        if (typeof patch.showModernLabels !== 'boolean') {
          throw new BiblicalMapError('INVALID_INPUT', 'showModernLabels must be a boolean.')
        }
        draft.showModernLabels = patch.showModernLabels
      }
      if (patch.showRivers !== undefined) {
        if (typeof patch.showRivers !== 'boolean') {
          throw new BiblicalMapError('INVALID_INPUT', 'showRivers must be a boolean.')
        }
        draft.showRivers = patch.showRivers
      }
      if (patch.search !== undefined) {
        if (typeof patch.search !== 'string') {
          throw new BiblicalMapError('INVALID_INPUT', 'search must be a string.')
        }
        draft.search = patch.search.slice(0, MAX_SEARCH_LENGTH)
      }
      if (patch.selectedPlaceId !== undefined) {
        if (patch.selectedPlaceId === null) {
          draft.selectedPlaceId = null
        } else {
          const place = resolvePlace(String(patch.selectedPlaceId))
          if (!place) {
            throw new BiblicalMapError(
              'PLACE_NOT_FOUND',
              `Unknown biblical place: ${String(patch.selectedPlaceId)}`,
            )
          }
          draft.selectedPlaceId = place.id
        }
      }
      if (patch.comparePair !== undefined) {
        if (!Array.isArray(patch.comparePair) || patch.comparePair.length !== 2) {
          throw new BiblicalMapError(
            'INVALID_INPUT',
            'comparePair must contain exactly two place IDs.',
          )
        }
        const first = resolvePlace(String(patch.comparePair[0]))
        const second = resolvePlace(String(patch.comparePair[1]))
        if (!first || !second) {
          throw new BiblicalMapError(
            'PLACE_NOT_FOUND',
            'One or both places in comparePair could not be found.',
          )
        }
        draft.comparePair = [first.id, second.id]
      }
    })
    return { state }
  }
  async addNote(placeId, text) {
    const place = resolvePlace(typeof placeId === 'string' ? placeId : '')
    if (!place) {
      throw new BiblicalMapError('PLACE_NOT_FOUND', `Unknown biblical place: ${String(placeId)}`)
    }
    if (typeof text !== 'string' || text.trim().length === 0) {
      throw new BiblicalMapError('INVALID_INPUT', 'Note text must be a non-empty string.')
    }
    const trimmed = text.trim()
    if (trimmed.length > MAX_NOTE_LENGTH) {
      throw new BiblicalMapError(
        'INVALID_INPUT',
        `Note text must be at most ${MAX_NOTE_LENGTH} characters.`,
      )
    }
    return this.mutate((draft) => {
      const note = {
        id: randomUUID().slice(0, 8),
        placeId: place.id,
        text: trimmed,
        createdAt: new Date().toISOString(),
      }
      draft.notes.unshift(note)
      draft.selectedPlaceId = place.id
      return { note, place }
    })
  }
  async removeNote(noteId) {
    if (typeof noteId !== 'string' || noteId.trim().length === 0) {
      throw new BiblicalMapError('INVALID_INPUT', 'noteId must be a non-empty string.')
    }
    return this.mutate((draft) => {
      const idx = draft.notes.findIndex((n) => n.id === noteId.trim())
      if (idx === -1) {
        throw new BiblicalMapError('NOTE_NOT_FOUND', `No study note found with ID "${noteId}".`)
      }
      const [removed] = draft.notes.splice(idx, 1)
      return { removed: removed }
    })
  }
  async reset(clearNotes = false) {
    const { state } = await this.mutate((draft) => {
      draft.viewMode = 'map'
      draft.era = 'all'
      draft.region = 'all'
      draft.certainty = 'all'
      draft.tradition = 'nrsv-ce'
      draft.preset = 'all'
      draft.activeRouteId = null
      draft.showRoutes = true
      draft.showModernLabels = true
      draft.showRivers = true
      draft.search = ''
      draft.selectedPlaceId = 'jerusalem'
      draft.comparePair = ['nazareth', 'bethlehem']
      if (clearNotes === true) {
        draft.notes = []
      }
    })
    return { state }
  }
  async handleRequest(req, res) {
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
        const entry = STATIC_FILES.get(pathname)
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
          comparePair: [body.firstPlaceId, body.secondPlaceId],
        })
        sendJson(res, 200, buildPayload(state))
        return
      }
      if (method === 'POST' && pathname === '/api/notes') {
        const body = await readJsonBody(req)
        const { state, result } = await this.addNote(body.placeId, body.text)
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
      if (error instanceof BiblicalMapError) {
        const status =
          error.code === 'PLACE_NOT_FOUND' || error.code === 'NOTE_NOT_FOUND'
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
      const err = error
      this.log(`HTTP handler error: ${err?.message || String(error)}`)
      sendJson(res, 500, { error: 'INTERNAL_ERROR', message: 'Unexpected server error.' })
    }
  }
  async start() {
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
    await new Promise((resolve, reject) => {
      server.once('error', reject)
      server.listen(this.preferredPort, this.host, () => resolve())
    })
    const address = server.address()
    const port = typeof address === 'object' && address ? address.port : 0
    this.server = server
    this.url = `http://${this.host}:${port}/`
    return this.url
  }
  async stop() {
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
      await new Promise((resolve) => srv.close(() => resolve()))
    }
  }
}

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
} from './lib/catalog.js'
import {
  STATE_FORMAT,
  STATE_VERSION,
  VALID_CERTAINTIES,
  VALID_ERAS,
  VALID_PRESETS,
  VALID_REGIONS,
  VALID_TRADITIONS,
  VALID_VIEWS,
} from './lib/types.js'

const STORAGE_KEY = 'holy-agent-biblical-map:state:v1'
const MAX_NOTE_LENGTH = 1000
const MAX_SEARCH_LENGTH = 120
const VALID_ROUTE_IDS = new Set(JOURNEY_ROUTES.map((r) => r.id))

function createDefaultState() {
  return {
    format: STATE_FORMAT,
    version: STATE_VERSION,
    domainKey: 'static-web',
    updatedAt: new Date().toISOString(),
    viewMode: 'map',
    era: 'all',
    region: 'all',
    certainty: 'all',
    tradition: 'nrsv-ce',
    preset: 'all',
    activeRouteId: null,
    showRoutes: true,
    showModernLabels: true,
    showRivers: true,
    search: '',
    selectedPlaceId: 'jerusalem',
    comparePair: ['nazareth', 'bethlehem'],
    notes: [],
  }
}

function sanitizeState(raw) {
  const base = createDefaultState()
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base
  if (raw.format !== STATE_FORMAT || raw.version !== STATE_VERSION) return base

  const viewMode =
    typeof raw.viewMode === 'string' && VALID_VIEWS.has(raw.viewMode) ? raw.viewMode : base.viewMode
  const era = typeof raw.era === 'string' && VALID_ERAS.has(raw.era) ? raw.era : base.era
  const region =
    typeof raw.region === 'string' && VALID_REGIONS.has(raw.region) ? raw.region : base.region
  const certainty =
    typeof raw.certainty === 'string' && VALID_CERTAINTIES.has(raw.certainty)
      ? raw.certainty
      : base.certainty
  const tradition =
    typeof raw.tradition === 'string' && VALID_TRADITIONS.has(raw.tradition)
      ? raw.tradition
      : base.tradition
  const preset =
    typeof raw.preset === 'string' && VALID_PRESETS.has(raw.preset) ? raw.preset : base.preset
  const activeRouteId =
    typeof raw.activeRouteId === 'string' && VALID_ROUTE_IDS.has(raw.activeRouteId)
      ? raw.activeRouteId
      : null
  const showRoutes = typeof raw.showRoutes === 'boolean' ? raw.showRoutes : base.showRoutes
  const showModernLabels =
    typeof raw.showModernLabels === 'boolean' ? raw.showModernLabels : base.showModernLabels
  const showRivers = typeof raw.showRivers === 'boolean' ? raw.showRivers : base.showRivers
  const search = typeof raw.search === 'string' ? raw.search.slice(0, MAX_SEARCH_LENGTH) : ''

  let selectedPlaceId = base.selectedPlaceId
  if (raw.selectedPlaceId === null) {
    selectedPlaceId = null
  } else if (typeof raw.selectedPlaceId === 'string') {
    const resolved = resolvePlace(raw.selectedPlaceId)
    selectedPlaceId = resolved ? resolved.id : base.selectedPlaceId
  }

  let comparePair = base.comparePair
  if (Array.isArray(raw.comparePair) && raw.comparePair.length === 2) {
    const first = resolvePlace(raw.comparePair[0])
    const second = resolvePlace(raw.comparePair[1])
    if (first && second) comparePair = [first.id, second.id]
  }

  const notes = Array.isArray(raw.notes)
    ? raw.notes
        .filter(
          (n) =>
            n &&
            typeof n === 'object' &&
            typeof n.id === 'string' &&
            typeof n.placeId === 'string' &&
            typeof n.text === 'string' &&
            typeof n.createdAt === 'string',
        )
        .map((n) => ({
          id: n.id,
          placeId: n.placeId,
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
    era,
    region,
    certainty,
    tradition,
    preset,
    activeRouteId,
    showRoutes,
    showModernLabels,
    showRivers,
    search,
    selectedPlaceId,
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
    if (patch.era !== undefined) {
      if (typeof patch.era !== 'string' || !VALID_ERAS.has(patch.era)) {
        fail(`Invalid era: ${String(patch.era)}`)
      }
      draft.era = patch.era
    }
    if (patch.region !== undefined) {
      if (typeof patch.region !== 'string' || !VALID_REGIONS.has(patch.region)) {
        fail(`Invalid region: ${String(patch.region)}`)
      }
      draft.region = patch.region
    }
    if (patch.certainty !== undefined) {
      if (typeof patch.certainty !== 'string' || !VALID_CERTAINTIES.has(patch.certainty)) {
        fail(`Invalid certainty: ${String(patch.certainty)}`)
      }
      draft.certainty = patch.certainty
    }
    if (patch.tradition !== undefined) {
      if (typeof patch.tradition !== 'string' || !VALID_TRADITIONS.has(patch.tradition)) {
        fail(`Invalid tradition: ${String(patch.tradition)}`)
      }
      draft.tradition = patch.tradition
    }
    if (patch.preset !== undefined) {
      if (typeof patch.preset !== 'string' || !VALID_PRESETS.has(patch.preset)) {
        fail(`Invalid preset: ${String(patch.preset)}`)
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
        fail(`Unknown route ID: ${String(patch.activeRouteId)}`)
      } else {
        draft.activeRouteId = patch.activeRouteId
      }
    }
    if (patch.showRoutes !== undefined) {
      if (typeof patch.showRoutes !== 'boolean') fail('showRoutes must be a boolean.')
      draft.showRoutes = patch.showRoutes
    }
    if (patch.showModernLabels !== undefined) {
      if (typeof patch.showModernLabels !== 'boolean') {
        fail('showModernLabels must be a boolean.')
      }
      draft.showModernLabels = patch.showModernLabels
    }
    if (patch.showRivers !== undefined) {
      if (typeof patch.showRivers !== 'boolean') fail('showRivers must be a boolean.')
      draft.showRivers = patch.showRivers
    }
    if (patch.search !== undefined) {
      if (typeof patch.search !== 'string') fail('search must be a string.')
      draft.search = patch.search.slice(0, MAX_SEARCH_LENGTH)
    }
    if (patch.selectedPlaceId !== undefined) {
      if (patch.selectedPlaceId === null) {
        draft.selectedPlaceId = null
      } else {
        const place = resolvePlace(String(patch.selectedPlaceId))
        if (!place) fail(`Unknown biblical place: ${String(patch.selectedPlaceId)}`)
        draft.selectedPlaceId = place.id
      }
    }
    if (patch.comparePair !== undefined) {
      if (!Array.isArray(patch.comparePair) || patch.comparePair.length !== 2) {
        fail('comparePair must contain exactly two place IDs.')
      }
      const first = resolvePlace(String(patch.comparePair[0]))
      const second = resolvePlace(String(patch.comparePair[1]))
      if (!first || !second) fail('One or both places in comparePair could not be found.')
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
    async setComparePair(firstPlaceId, secondPlaceId) {
      return applyPatch({ comparePair: [firstPlaceId, secondPlaceId] })
    },
    async addNote(placeId, text) {
      const place = resolvePlace(typeof placeId === 'string' ? placeId : '')
      if (!place) fail(`Unknown biblical place: ${String(placeId)}`)
      if (typeof text !== 'string' || text.trim().length === 0) {
        fail('Note text must be a non-empty string.')
      }
      const trimmed = text.trim()
      if (trimmed.length > MAX_NOTE_LENGTH) {
        fail(`Note text must be at most ${MAX_NOTE_LENGTH} characters.`)
      }
      const note = {
        id: generateId(),
        placeId: place.id,
        text: trimmed,
        createdAt: new Date().toISOString(),
      }
      const draft = structuredClone(state)
      draft.notes.unshift(note)
      draft.selectedPlaceId = place.id
      return { ...commit(draft), createdNote: note }
    },
    async deleteNote(noteId) {
      if (typeof noteId !== 'string' || noteId.trim().length === 0) {
        fail('noteId must be a non-empty string.')
      }
      const draft = structuredClone(state)
      const idx = draft.notes.findIndex((n) => n.id === noteId.trim())
      if (idx === -1) fail(`No study note found with ID "${noteId}".`)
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

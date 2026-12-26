import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import path from 'node:path'
import { BiblicalMapError } from './errors.js'
import {
  STATE_FORMAT,
  STATE_VERSION,
  VALID_CERTAINTIES,
  VALID_ERAS,
  VALID_PRESETS,
  VALID_REGIONS,
  VALID_TRADITIONS,
  VALID_VIEWS,
  type BiblicalMapState,
  type CertaintyFilter,
  type EraFilter,
  type MapPreset,
  type RegionFilter,
  type StudyNote,
  type Tradition,
  type ViewMode,
} from './types.js'

export { STATE_FORMAT, STATE_VERSION }

export function resolveCopilotHome(): string {
  const envHome = process.env.COPILOT_HOME
  return typeof envHome === 'string' && envHome.length > 0
    ? envHome
    : path.join(homedir(), '.copilot')
}

export function getDataDir(canvasId: string): string {
  return path.join(resolveCopilotHome(), 'extension-data', canvasId)
}

export function deriveDomainKey(workingDirectory?: string): string {
  const normalized =
    typeof workingDirectory === 'string' && workingDirectory.trim().length > 0
      ? path.resolve(workingDirectory).toLowerCase()
      : 'default'
  return createHash('sha256').update(normalized).digest('hex').slice(0, 16)
}

export function createDefaultState(domainKey: string): BiblicalMapState {
  return {
    format: STATE_FORMAT,
    version: STATE_VERSION,
    domainKey,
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function validateNote(note: unknown): StudyNote {
  if (
    !isRecord(note) ||
    typeof note.id !== 'string' ||
    typeof note.placeId !== 'string' ||
    typeof note.text !== 'string' ||
    typeof note.createdAt !== 'string'
  ) {
    throw new BiblicalMapError('CORRUPT_STATE', 'Malformed note entry in stored state.')
  }
  return {
    id: note.id,
    placeId: note.placeId,
    text: note.text,
    createdAt: note.createdAt,
  }
}

function validateStateShape(raw: unknown, expectedDomainKey: string): BiblicalMapState {
  if (!isRecord(raw)) {
    throw new BiblicalMapError('CORRUPT_STATE', 'Stored biblical map state is not a JSON object.')
  }
  if (raw.format !== STATE_FORMAT) {
    throw new BiblicalMapError('CORRUPT_STATE', `Unrecognized state format: ${String(raw.format)}`)
  }
  if (raw.version !== STATE_VERSION) {
    throw new BiblicalMapError(
      'UNSUPPORTED_STATE_VERSION',
      `Unsupported state version: ${String(raw.version)}`,
    )
  }
  if (typeof raw.viewMode !== 'string' || !VALID_VIEWS.has(raw.viewMode)) {
    throw new BiblicalMapError(
      'CORRUPT_STATE',
      `Invalid viewMode in stored state: ${String(raw.viewMode)}`,
    )
  }
  if (typeof raw.era !== 'string' || !VALID_ERAS.has(raw.era)) {
    throw new BiblicalMapError('CORRUPT_STATE', `Invalid era in stored state: ${String(raw.era)}`)
  }
  if (typeof raw.region !== 'string' || !VALID_REGIONS.has(raw.region)) {
    throw new BiblicalMapError(
      'CORRUPT_STATE',
      `Invalid region in stored state: ${String(raw.region)}`,
    )
  }
  if (typeof raw.certainty !== 'string' || !VALID_CERTAINTIES.has(raw.certainty)) {
    throw new BiblicalMapError(
      'CORRUPT_STATE',
      `Invalid certainty in stored state: ${String(raw.certainty)}`,
    )
  }
  if (typeof raw.tradition !== 'string' || !VALID_TRADITIONS.has(raw.tradition)) {
    throw new BiblicalMapError(
      'CORRUPT_STATE',
      `Invalid tradition in stored state: ${String(raw.tradition)}`,
    )
  }
  if (typeof raw.preset !== 'string' || !VALID_PRESETS.has(raw.preset)) {
    throw new BiblicalMapError(
      'CORRUPT_STATE',
      `Invalid preset in stored state: ${String(raw.preset)}`,
    )
  }
  if (raw.activeRouteId !== null && typeof raw.activeRouteId !== 'string') {
    throw new BiblicalMapError('CORRUPT_STATE', 'Invalid activeRouteId in stored state.')
  }
  if (
    typeof raw.showRoutes !== 'boolean' ||
    typeof raw.showModernLabels !== 'boolean' ||
    typeof raw.showRivers !== 'boolean' ||
    typeof raw.search !== 'string'
  ) {
    throw new BiblicalMapError('CORRUPT_STATE', 'Invalid display/filter fields in stored state.')
  }
  if (raw.selectedPlaceId !== null && typeof raw.selectedPlaceId !== 'string') {
    throw new BiblicalMapError('CORRUPT_STATE', 'Invalid selectedPlaceId in stored state.')
  }
  if (
    !Array.isArray(raw.comparePair) ||
    raw.comparePair.length !== 2 ||
    typeof raw.comparePair[0] !== 'string' ||
    typeof raw.comparePair[1] !== 'string'
  ) {
    throw new BiblicalMapError('CORRUPT_STATE', 'Invalid comparePair in stored state.')
  }
  if (!Array.isArray(raw.notes)) {
    throw new BiblicalMapError('CORRUPT_STATE', 'Invalid notes array in stored state.')
  }

  return {
    format: STATE_FORMAT,
    version: STATE_VERSION,
    domainKey: typeof raw.domainKey === 'string' ? raw.domainKey : expectedDomainKey,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
    viewMode: raw.viewMode as ViewMode,
    era: raw.era as EraFilter,
    region: raw.region as RegionFilter,
    certainty: raw.certainty as CertaintyFilter,
    tradition: raw.tradition as Tradition,
    preset: raw.preset as MapPreset,
    activeRouteId: raw.activeRouteId,
    showRoutes: raw.showRoutes,
    showModernLabels: raw.showModernLabels,
    showRivers: raw.showRivers,
    search: raw.search,
    selectedPlaceId: raw.selectedPlaceId,
    comparePair: [raw.comparePair[0], raw.comparePair[1]],
    notes: raw.notes.map(validateNote),
  }
}

export class BiblicalMapStore {
  public readonly canvasId: string
  public readonly dataDir: string

  constructor(canvasId: string) {
    this.canvasId = canvasId
    this.dataDir = getDataDir(canvasId)
  }

  getFilePath(domainKey: string): string {
    return path.join(this.dataDir, `state-${domainKey}.json`)
  }

  async load(domainKey: string): Promise<BiblicalMapState> {
    const filePath = this.getFilePath(domainKey)
    let text: string
    try {
      text = await readFile(filePath, 'utf8')
    } catch (error) {
      const err = error as NodeJS.ErrnoException
      if (err?.code === 'ENOENT') {
        return createDefaultState(domainKey)
      }
      throw new BiblicalMapError(
        'STORAGE_READ_FAILED',
        `Failed to read biblical map state: ${err?.message || String(error)}`,
      )
    }
    let parsed: unknown
    try {
      parsed = JSON.parse(text)
    } catch (error) {
      const err = error as Error
      throw new BiblicalMapError(
        'CORRUPT_STATE',
        `Stored biblical map state contains invalid JSON: ${err?.message || String(error)}`,
      )
    }
    return validateStateShape(parsed, domainKey)
  }

  async save(domainKey: string, state: BiblicalMapState): Promise<BiblicalMapState> {
    const next = validateStateShape(
      {
        ...state,
        format: STATE_FORMAT,
        version: STATE_VERSION,
        domainKey,
        updatedAt: new Date().toISOString(),
      },
      domainKey,
    )
    const target = this.getFilePath(domainKey)
    const tmp = path.join(this.dataDir, `.state-${domainKey}-${process.pid}-${randomUUID()}.tmp`)
    try {
      await mkdir(this.dataDir, { recursive: true })
      await writeFile(tmp, JSON.stringify(next, null, 2), 'utf8')
      await rename(tmp, target)
      return next
    } catch (error) {
      try {
        await unlink(tmp)
      } catch {
        // ignore cleanup errors
      }
      const err = error as Error
      throw new BiblicalMapError(
        'STORAGE_WRITE_FAILED',
        `Failed to save biblical map state: ${err?.message || String(error)}`,
      )
    }
  }
}

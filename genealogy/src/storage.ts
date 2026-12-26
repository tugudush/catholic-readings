import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import path from 'node:path'
import { GenealogyError } from './errors.js'
import {
  STATE_FORMAT,
  STATE_VERSION,
  VALID_BRANCHES,
  VALID_TRADITIONS,
  VALID_VIEWS,
  type BranchFilter,
  type GenealogyState,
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

export function createDefaultState(domainKey: string): GenealogyState {
  return {
    format: STATE_FORMAT,
    version: STATE_VERSION,
    domainKey,
    updatedAt: new Date().toISOString(),
    viewMode: 'tree',
    branch: 'all',
    tradition: 'nrsv-ce',
    search: '',
    showCollateral: true,
    selectedPersonId: 'abraham',
    comparePair: ['adam', 'abraham'],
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
    typeof note.personId !== 'string' ||
    typeof note.text !== 'string' ||
    typeof note.createdAt !== 'string'
  ) {
    throw new GenealogyError('CORRUPT_STATE', 'Malformed note entry in stored state.')
  }
  return {
    id: note.id,
    personId: note.personId,
    text: note.text,
    createdAt: note.createdAt,
  }
}

function validateStateShape(raw: unknown, expectedDomainKey: string): GenealogyState {
  if (!isRecord(raw)) {
    throw new GenealogyError('CORRUPT_STATE', 'Stored genealogy state is not a JSON object.')
  }
  if (raw.format !== STATE_FORMAT) {
    throw new GenealogyError('CORRUPT_STATE', `Unrecognized state format: ${String(raw.format)}`)
  }
  if (raw.version !== STATE_VERSION) {
    throw new GenealogyError(
      'UNSUPPORTED_STATE_VERSION',
      `Unsupported state version: ${String(raw.version)}`,
    )
  }
  if (typeof raw.viewMode !== 'string' || !VALID_VIEWS.has(raw.viewMode)) {
    throw new GenealogyError(
      'CORRUPT_STATE',
      `Invalid viewMode in stored state: ${String(raw.viewMode)}`,
    )
  }
  if (typeof raw.branch !== 'string' || !VALID_BRANCHES.has(raw.branch)) {
    throw new GenealogyError(
      'CORRUPT_STATE',
      `Invalid branch in stored state: ${String(raw.branch)}`,
    )
  }
  if (typeof raw.tradition !== 'string' || !VALID_TRADITIONS.has(raw.tradition)) {
    throw new GenealogyError(
      'CORRUPT_STATE',
      `Invalid tradition in stored state: ${String(raw.tradition)}`,
    )
  }
  if (typeof raw.search !== 'string' || typeof raw.showCollateral !== 'boolean') {
    throw new GenealogyError('CORRUPT_STATE', 'Invalid filter fields in stored state.')
  }
  if (raw.selectedPersonId !== null && typeof raw.selectedPersonId !== 'string') {
    throw new GenealogyError('CORRUPT_STATE', 'Invalid selectedPersonId in stored state.')
  }
  if (
    !Array.isArray(raw.comparePair) ||
    raw.comparePair.length !== 2 ||
    typeof raw.comparePair[0] !== 'string' ||
    typeof raw.comparePair[1] !== 'string'
  ) {
    throw new GenealogyError('CORRUPT_STATE', 'Invalid comparePair in stored state.')
  }
  if (!Array.isArray(raw.notes)) {
    throw new GenealogyError('CORRUPT_STATE', 'Invalid notes array in stored state.')
  }

  const notes = raw.notes.map(validateNote)
  return {
    format: STATE_FORMAT,
    version: STATE_VERSION,
    domainKey: typeof raw.domainKey === 'string' ? raw.domainKey : expectedDomainKey,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
    viewMode: raw.viewMode as ViewMode,
    branch: raw.branch as BranchFilter,
    tradition: raw.tradition as Tradition,
    search: raw.search,
    showCollateral: raw.showCollateral,
    selectedPersonId: raw.selectedPersonId,
    comparePair: [raw.comparePair[0], raw.comparePair[1]],
    notes,
  }
}

export class GenealogyStore {
  public readonly canvasId: string
  public readonly dataDir: string

  constructor(canvasId: string) {
    this.canvasId = canvasId
    this.dataDir = getDataDir(canvasId)
  }

  getFilePath(domainKey: string): string {
    return path.join(this.dataDir, `state-${domainKey}.json`)
  }

  async load(domainKey: string): Promise<GenealogyState> {
    const filePath = this.getFilePath(domainKey)
    let text: string
    try {
      text = await readFile(filePath, 'utf8')
    } catch (error) {
      const err = error as NodeJS.ErrnoException
      if (err?.code === 'ENOENT') {
        return createDefaultState(domainKey)
      }
      throw new GenealogyError(
        'STORAGE_READ_FAILED',
        `Failed to read genealogy state: ${err?.message || String(error)}`,
      )
    }
    let parsed: unknown
    try {
      parsed = JSON.parse(text)
    } catch (error) {
      const err = error as Error
      throw new GenealogyError(
        'CORRUPT_STATE',
        `Stored genealogy state contains invalid JSON: ${err?.message || String(error)}`,
      )
    }
    return validateStateShape(parsed, domainKey)
  }

  async save(domainKey: string, state: GenealogyState): Promise<GenealogyState> {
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
      throw new GenealogyError(
        'STORAGE_WRITE_FAILED',
        `Failed to save genealogy state: ${err?.message || String(error)}`,
      )
    }
  }
}

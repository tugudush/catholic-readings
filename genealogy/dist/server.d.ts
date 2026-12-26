import { type IncomingMessage, type ServerResponse } from 'node:http'
import type { GenealogyStore } from './storage.js'
import { type ApiPayload, type GenealogyState, type Person, type StudyNote } from './types.js'
export declare function buildPayload(state: GenealogyState): ApiPayload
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
export declare class GenealogyInstance {
  readonly instanceId: string
  readonly domainKey: string
  readonly store: GenealogyStore
  private readonly log
  private readonly host
  private readonly preferredPort
  private state
  private server
  private url
  private readonly sseClients
  private writeChain
  constructor({ instanceId, domainKey, store, log, port, host }: GenealogyInstanceOptions)
  getUrl(): string | null
  getPort(): number | null
  reloadState(): Promise<GenealogyState>
  private mutate
  broadcastState(): void
  applyViewUpdate(patch: ViewUpdatePatch): Promise<{
    state: GenealogyState
  }>
  addNote(
    personId: unknown,
    text: unknown,
  ): Promise<{
    state: GenealogyState
    result: {
      note: StudyNote
      person: Person
    }
  }>
  removeNote(noteId: unknown): Promise<{
    state: GenealogyState
    result: {
      removed: StudyNote
    }
  }>
  reset(clearNotes?: boolean): Promise<{
    state: GenealogyState
  }>
  handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void>
  start(): Promise<string>
  stop(): Promise<void>
}

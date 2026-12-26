import { type IncomingMessage, type ServerResponse } from 'node:http'
import type { BiblicalMapStore } from './storage.js'
import {
  type ApiPayload,
  type BiblicalMapState,
  type BiblicalPlace,
  type StudyNote,
} from './types.js'
export declare function buildPayload(state: BiblicalMapState): ApiPayload
export interface BiblicalMapInstanceOptions {
  instanceId: string
  domainKey: string
  store: BiblicalMapStore
  log?: (message: string) => void
  port?: number
  host?: string
}
export interface ViewUpdatePatch {
  viewMode?: unknown
  era?: unknown
  region?: unknown
  certainty?: unknown
  tradition?: unknown
  preset?: unknown
  activeRouteId?: unknown
  showRoutes?: unknown
  showModernLabels?: unknown
  showRivers?: unknown
  search?: unknown
  selectedPlaceId?: unknown
  comparePair?: unknown
}
export declare class BiblicalMapInstance {
  readonly instanceId: string
  readonly domainKey: string
  readonly store: BiblicalMapStore
  private readonly log
  private readonly host
  private readonly preferredPort
  private state
  private server
  private url
  private readonly sseClients
  private writeChain
  constructor({ instanceId, domainKey, store, log, port, host }: BiblicalMapInstanceOptions)
  getUrl(): string | null
  getPort(): number | null
  reloadState(): Promise<BiblicalMapState>
  private mutate
  broadcastState(): void
  applyViewUpdate(patch: ViewUpdatePatch): Promise<{
    state: BiblicalMapState
  }>
  addNote(
    placeId: unknown,
    text: unknown,
  ): Promise<{
    state: BiblicalMapState
    result: {
      note: StudyNote
      place: BiblicalPlace
    }
  }>
  removeNote(noteId: unknown): Promise<{
    state: BiblicalMapState
    result: {
      removed: StudyNote
    }
  }>
  reset(clearNotes?: boolean): Promise<{
    state: BiblicalMapState
  }>
  handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void>
  start(): Promise<string>
  stop(): Promise<void>
}

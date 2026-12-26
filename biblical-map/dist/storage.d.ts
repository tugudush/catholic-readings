import { STATE_FORMAT, STATE_VERSION, type BiblicalMapState } from './types.js'
export { STATE_FORMAT, STATE_VERSION }
export declare function resolveCopilotHome(): string
export declare function getDataDir(canvasId: string): string
export declare function deriveDomainKey(workingDirectory?: string): string
export declare function createDefaultState(domainKey: string): BiblicalMapState
export declare class BiblicalMapStore {
  readonly canvasId: string
  readonly dataDir: string
  constructor(canvasId: string)
  getFilePath(domainKey: string): string
  load(domainKey: string): Promise<BiblicalMapState>
  save(domainKey: string, state: BiblicalMapState): Promise<BiblicalMapState>
}

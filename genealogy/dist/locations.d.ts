import type { LocationEntry } from './types.js'
export interface PersonLocationData {
  primaryLocation: string
  locationHistory: LocationEntry[]
}
export declare const LOCATION_DATA: Record<string, PersonLocationData>

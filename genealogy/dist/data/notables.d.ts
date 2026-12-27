import type { Person } from '../types.js'
import type { PersonLocationData } from '../locations.js'
type RawPerson = Omit<Person, 'primaryLocation' | 'locationHistory'>
export declare const NOTABLES_PEOPLE: RawPerson[]
export declare const NOTABLES_LOCATIONS: Record<string, PersonLocationData>
export {}

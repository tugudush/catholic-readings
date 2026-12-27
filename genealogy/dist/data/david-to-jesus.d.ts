import type { Person } from '../types.js'
import type { PersonLocationData } from '../locations.js'
type RawPerson = Omit<Person, 'primaryLocation' | 'locationHistory'>
export declare const DAVID_TO_JESUS_PEOPLE: RawPerson[]
export declare const DAVID_TO_JESUS_LOCATIONS: Record<string, PersonLocationData>
export {}

import { GEOGRAPHY } from './geography.js'
import { PLACES } from './places.js'
import { JOURNEY_ROUTES } from './routes.js'
import type {
  BiblicalPlace,
  CertaintyFilter,
  ComparisonResult,
  DatasetMetadata,
  EraFilter,
  FilterOptions,
  GuideEntry,
  MapPreset,
  RegionFilter,
} from './types.js'
export { GEOGRAPHY, PLACES, JOURNEY_ROUTES }
export declare const DATASET_METADATA: DatasetMetadata
export declare const ERA_LABELS: Record<EraFilter, string>
export declare const REGION_LABELS: Record<RegionFilter, string>
export declare const CERTAINTY_LABELS: Record<CertaintyFilter, string>
export declare const PRESET_LABELS: Record<MapPreset, string>
export declare const PRESET_BOUNDS: Record<
  MapPreset,
  {
    minLon: number
    maxLon: number
    minLat: number
    maxLat: number
  }
>
export declare const GUIDE_ENTRIES: GuideEntry[]
export declare function getCountryCount(): number
export declare function resolvePlace(query: string): BiblicalPlace | null
export declare function filterPlaces(options?: FilterOptions): BiblicalPlace[]
export declare function haversineKm(from: [number, number], to: [number, number]): number
export declare function comparePlaces(firstId: string, secondId: string): ComparisonResult

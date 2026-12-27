export const CANVAS_ID = 'holy-agent-biblical-map'
export const STATE_FORMAT = 'holy-agent-biblical-map-state'
export const STATE_VERSION = 1

export type Era =
  'primeval-patriarchs' | 'exodus-conquest' | 'monarchy-exile' | 'gospels' | 'apostolic'

export type RegionId =
  | 'holy-land'
  | 'galilee-north'
  | 'transjordan'
  | 'egypt-sinai'
  | 'mesopotamia-persia'
  | 'syria-anatolia'
  | 'greece-aegean'
  | 'italy-med'
  | 'iberia-west'
  | 'black-sea-caucasus'
  | 'ethiopia-east-africa'
  | 'india-south-asia'

export type PlaceCategory = 'city' | 'sanctuary' | 'mountain' | 'water' | 'region'

export type IdentificationCertainty =
  'verified' | 'probable' | 'traditional' | 'debated' | 'symbolic-textual'

export type RouteGroup = 'biblical' | 'apostolic'
export type RouteBasis = 'scripture' | 'scripture-and-tradition' | 'tradition'

export type ViewMode = 'map' | 'table' | 'routes' | 'guide'
export type EraFilter = 'all' | Era
export type RegionFilter = 'all' | RegionId
export type CertaintyFilter = 'all' | IdentificationCertainty
export type Tradition = 'nrsv-ce' | 'vulgate'
export type MapPreset =
  'all' | 'holy-land' | 'patriarchs' | 'exodus' | 'exile' | 'paul' | 'apostles'

export const VALID_VIEWS: ReadonlySet<string> = new Set<ViewMode>([
  'map',
  'table',
  'routes',
  'guide',
])
export const VALID_ERAS: ReadonlySet<string> = new Set<EraFilter>([
  'all',
  'primeval-patriarchs',
  'exodus-conquest',
  'monarchy-exile',
  'gospels',
  'apostolic',
])
export const VALID_REGIONS: ReadonlySet<string> = new Set<RegionFilter>([
  'all',
  'holy-land',
  'galilee-north',
  'transjordan',
  'egypt-sinai',
  'mesopotamia-persia',
  'syria-anatolia',
  'greece-aegean',
  'italy-med',
  'iberia-west',
  'black-sea-caucasus',
  'ethiopia-east-africa',
  'india-south-asia',
])
export const VALID_CERTAINTIES: ReadonlySet<string> = new Set<CertaintyFilter>([
  'all',
  'verified',
  'probable',
  'traditional',
  'debated',
  'symbolic-textual',
])
export const VALID_TRADITIONS: ReadonlySet<string> = new Set<Tradition>(['nrsv-ce', 'vulgate'])
export const VALID_PRESETS: ReadonlySet<string> = new Set<MapPreset>([
  'all',
  'holy-land',
  'patriarchs',
  'exodus',
  'exile',
  'paul',
  'apostles',
])

export type LonLat = [number, number]

export interface GeoFeature {
  id: string
  name: string
  kind: 'land' | 'water' | 'river'
  coords: LonLat[]
  labelPos?: LonLat
}

export interface GeographyData {
  bounds: { minLon: number; maxLon: number; minLat: number; maxLat: number }
  landmasses: GeoFeature[]
  waterBodies: GeoFeature[]
  rivers: GeoFeature[]
  regionLabels: Array<{
    name: string
    modernHint?: string
    coords: LonLat
    size?: 'lg' | 'md' | 'sm'
  }>
}

export interface BiblicalPlace {
  id: string
  name: string
  vulgateName: string
  originalName: string
  modernName: string
  modernCountry: string
  modernNote: string
  coords: LonLat
  certainty: IdentificationCertainty
  region: RegionId
  category: PlaceCategory
  eras: Era[]
  scripturalRefs: string[]
  summary: string
  theologicalNote: string
  connectedFigures: string[]
  routeIds?: string[]
  tags?: string[]
}

export interface JourneyRoute {
  id: string
  name: string
  shortName?: string
  group: RouteGroup
  basis: RouteBasis
  period: string
  color: string
  description: string
  scripturalRef: string
  placeIds: string[]
  note: string
}

export interface GuideEntry {
  title: string
  authority: string
  body: string
}

export interface DatasetMetadata {
  title: string
  sources: string[]
  doctrinalNote: string
}

export interface StudyNote {
  id: string
  placeId: string
  text: string
  createdAt: string
}

export interface BiblicalMapState {
  format: typeof STATE_FORMAT
  version: typeof STATE_VERSION
  domainKey: string
  updatedAt: string
  viewMode: ViewMode
  era: EraFilter
  region: RegionFilter
  certainty: CertaintyFilter
  tradition: Tradition
  preset: MapPreset
  activeRouteId: string | null
  showRoutes: boolean
  showModernLabels: boolean
  showRivers: boolean
  search: string
  selectedPlaceId: string | null
  comparePair: [string, string]
  notes: StudyNote[]
}

export interface FilterOptions {
  era?: EraFilter
  region?: RegionFilter
  certainty?: CertaintyFilter
  tradition?: Tradition
  search?: string
}

export interface ComparisonPlaceSummary {
  id: string
  name: string
  vulgateName: string
  modernName: string
  modernCountry: string
  certainty: IdentificationCertainty
  region: RegionId
  coords: LonLat
}

export interface ComparisonSuccess {
  first: ComparisonPlaceSummary
  second: ComparisonPlaceSummary
  distanceKm: number
  distanceMiles: number
  bearing: string
  sameCountry: boolean
  sharedEras: Era[]
  sharedRoutes: string[]
}

export interface ComparisonError {
  error: string
}

export type ComparisonResult = ComparisonSuccess | ComparisonError

export interface ApiPayload {
  state: BiblicalMapState
  metadata: DatasetMetadata
  eraLabels: Record<EraFilter, string>
  regionLabels: Record<RegionFilter, string>
  certaintyLabels: Record<CertaintyFilter, string>
  presetLabels: Record<MapPreset, string>
  presetBounds: Record<
    MapPreset,
    { minLon: number; maxLon: number; minLat: number; maxLat: number }
  >
  guideEntries: GuideEntry[]
  geography: GeographyData
  places: BiblicalPlace[]
  routes: JourneyRoute[]
  filteredIds: string[]
  selectedPlace: BiblicalPlace | null
  comparison: ComparisonSuccess | null
  counts: {
    total: number
    visible: number
    verified: number
    notes: number
    countries: number
  }
}

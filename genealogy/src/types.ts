export const CANVAS_ID = 'holy-agent-genealogy'
export const STATE_FORMAT = 'holy-agent-genealogy-state'
export const STATE_VERSION = 1

export type Era =
  | 'antediluvian'
  | 'post-flood'
  | 'patriarchal'
  | 'descendants'
  | 'exodus-judges'
  | 'united-kingdom'
  | 'divided-exile'
  | 'post-exile'
  | 'holy-family'
  | 'apostles'
  | 'nt-figures'

export type PersonBranch =
  | 'covenant'
  | 'cain'
  | 'noah-collateral'
  | 'terah-collateral'
  | 'ishmael'
  | 'keturah'
  | 'esau'
  | 'jacob'
  | 'textual-lxx'
  | 'royal-matthew'
  | 'luke-nathan'
  | 'mary-tradition'
  | 'apostle'
  | 'ot-notable'
  | 'nt-notable'

export type ViewMode = 'tree' | 'timeline' | 'table' | 'guide'
export type BranchFilter =
  | 'all'
  | 'covenant'
  | 'seth'
  | 'cain'
  | 'shem'
  | 'terah'
  | 'abraham'
  | 'judah-david'
  | 'david-jesus-matthew'
  | 'david-jesus-luke'
  | 'holy-family'
  | 'apostles'
  | 'ot-notables'
  | 'nt-notables'
export type Tradition = 'nrsv-ce' | 'vulgate' | 'luke-lxx'

export type ParentageKind =
  'biological' | 'legal' | 'traditional' | 'textual-lxx' | 'kinship' | 'none'

export type EvidenceLevel =
  'scripture' | 'tradition' | 'harmonization' | 'textual-variant' | 'unrecorded'

export type SecondaryLinkKind =
  | 'legal'
  | 'mother'
  | 'spouse'
  | 'sibling'
  | 'kin'
  | 'tradition'
  | 'successor'
  | 'companion'
  | 'omitted-king'

export interface SecondaryLink {
  targetId: string
  label: string
  kind: SecondaryLinkKind
}

export const VALID_VIEWS: ReadonlySet<string> = new Set<ViewMode>([
  'tree',
  'timeline',
  'table',
  'guide',
])
export const VALID_BRANCHES: ReadonlySet<string> = new Set<BranchFilter>([
  'all',
  'covenant',
  'seth',
  'cain',
  'shem',
  'terah',
  'abraham',
  'judah-david',
  'david-jesus-matthew',
  'david-jesus-luke',
  'holy-family',
  'apostles',
  'ot-notables',
  'nt-notables',
])
export const VALID_TRADITIONS: ReadonlySet<string> = new Set<Tradition>([
  'nrsv-ce',
  'vulgate',
  'luke-lxx',
])

export interface DatasetMetadata {
  title: string
  sources: string[]
  doctrinalNote: string
}

export type LocationCertainty = 'explicit' | 'regional' | 'unspecified' | 'symbolic-textual'

export interface LocationEntry {
  place: string
  modernContext?: string
  role: string
  scripturalRef: string
  certainty: LocationCertainty
  note?: string
}

export interface Person {
  id: string
  name: string
  vulgateName: string
  era: Era
  branch: PersonBranch
  generation: number
  generationLabel?: string
  fatherId: string | null
  motherId?: string | null
  parentageKind?: ParentageKind
  evidenceLevel?: EvidenceLevel
  secondaryLinks?: SecondaryLink[]
  motherName: string | null
  spouseNames: string[]
  isCovenantLine: boolean
  isCollateral: boolean
  scripturalRef: string
  nrsvAgeAtSon: number | null
  nrsvRemaining: number | null
  nrsvTotal: number | null
  vulgateAgeAtSon: number | null
  vulgateRemaining: number | null
  vulgateTotal: number | null
  amBirth: number | null
  amDeath: number | null
  summary: string
  note: string
  lxxNote?: string
  childrenSummary?: string[]
  tags?: string[]
  primaryLocation: string
  locationHistory: LocationEntry[]
}

export interface ReadingGuideEntry {
  title: string
  authority: string
  body: string
}

export interface StudyNote {
  id: string
  personId: string
  text: string
  createdAt: string
}

export interface GenealogyState {
  format: typeof STATE_FORMAT
  version: typeof STATE_VERSION
  domainKey: string
  updatedAt: string
  viewMode: ViewMode
  branch: BranchFilter
  tradition: Tradition
  search: string
  showCollateral: boolean
  selectedPersonId: string | null
  comparePair: [string, string]
  notes: StudyNote[]
}

export interface FilterOptions {
  branch?: BranchFilter
  search?: string
  showCollateral?: boolean
  tradition?: Tradition
}

export interface ComparisonPersonSummary {
  id: string
  name: string
  vulgateName: string
  generation: number
  branch: PersonBranch
  nrsvTotal: number | null
  vulgateTotal: number | null
  scripturalRef: string
}

export interface ComparisonSuccess {
  first: ComparisonPersonSummary
  second: ComparisonPersonSummary
  generationDifference: number
  lifespanDifferenceNrsv: number | null
  commonAncestor: { id: string; name: string; generation: number } | null
  stepsFromCommonAncestor: { first: number; second: number } | null
  overlapYearsNrsv: number | null
}

export interface ComparisonError {
  error: string
}

export type ComparisonResult = ComparisonSuccess | ComparisonError

export interface ApiPayload {
  state: GenealogyState
  metadata: DatasetMetadata
  branchLabels: Record<BranchFilter, string>
  readingGuide: ReadingGuideEntry[]
  people: Person[]
  filteredIds: string[]
  selectedPerson: Person | null
  comparison: ComparisonSuccess | null
  counts: {
    total: number
    visible: number
    covenant: number
    notes: number
  }
}

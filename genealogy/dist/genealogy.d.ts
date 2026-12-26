import type {
  BranchFilter,
  ComparisonResult,
  DatasetMetadata,
  FilterOptions,
  Person,
  ReadingGuideEntry,
} from './types.js'
export declare const DATASET_METADATA: DatasetMetadata
export declare const PEOPLE: Person[]
export declare const READING_GUIDE: ReadingGuideEntry[]
export declare const BRANCH_LABELS: Record<BranchFilter, string>
export declare function resolvePerson(idOrName: unknown): Person | null
export declare function getChildren(personId: string): Person[]
export declare function getAncestryPath(personId: string): Person[]
export declare function filterPeople({
  branch,
  search,
  showCollateral,
  tradition,
}?: FilterOptions): Person[]
export declare function comparePeople(
  firstIdOrName: unknown,
  secondIdOrName: unknown,
): ComparisonResult

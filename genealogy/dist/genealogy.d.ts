import type {
  BranchFilter,
  ComparisonResult,
  DatasetMetadata,
  FilterOptions,
  Person,
  ReadingGuideEntry,
} from './types.js'
export declare const DATASET_METADATA: DatasetMetadata
/**
 * Each person record:
 * - id: stable kebab-case identifier
 * - name: NRSV-CE name
 * - vulgateName: Vulgate/Douay-Rheims form when different
 * - era: 'antediluvian' | 'post-flood' | 'patriarchal' | 'descendants'
 * - branch: 'covenant' | 'cain' | 'noah-collateral' | 'terah-collateral' | 'ishmael' | 'keturah' | 'esau' | 'jacob' | 'textual-lxx'
 * - generation: numeric generation from Adam (Adam = 1)
 * - fatherId: primary paternal link id (or null)
 * - motherName: display name of mother when named in Genesis
 * - spouseNames: array of spouse/concubine names
 * - isCovenantLine: true if on the main Adam → Seth → Noah → Shem → Abraham → Isaac → Jacob → Judah path
 * - isCollateral: true if outside the primary Adam→Abraham→Isaac→Jacob line
 * - scripturalRef: concise citation
 * - nrsvAgeAtSon, nrsvRemaining, nrsvTotal: verified NRSV-CE / MT numbers (null if not given)
 * - vulgateAgeAtSon, vulgateRemaining, vulgateTotal: verified Vulgate numbers where verified
 * - amBirth, amDeath: narrative arithmetic offset in NRSV-CE (only for Gen 5 & 11 anchored figures; null otherwise)
 * - note: concise theological/historical/textual note
 */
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

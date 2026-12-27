import { LOCATION_DATA } from './locations.js'
import { APOSTLES_LOCATIONS, APOSTLES_PEOPLE } from './data/apostles.js'
import { DAVID_TO_JESUS_LOCATIONS, DAVID_TO_JESUS_PEOPLE } from './data/david-to-jesus.js'
import { NOTABLES_LOCATIONS, NOTABLES_PEOPLE } from './data/notables.js'
import type {
  BranchFilter,
  ComparisonResult,
  DatasetMetadata,
  FilterOptions,
  Person,
  ReadingGuideEntry,
} from './types.js'

// Verified Catholic Scripture genealogy dataset (NRSV-CE & Vulgate, with Luke 3:36 LXX witness note).
// Extends from Adam through Abraham, Judah, King David, both Gospel genealogies (Matthew 1 royal/Solomon
// line & Luke 3 Nathan line), the Holy Family (Jesus, Mary, Joseph & kin), the Apostles, and major
// Old & New Testament figures (including the Catholic deuterocanonical books).
// Narrative arithmetic (AM = Anno Mundi) is derived from the Genesis 5 & 11 numbers solely for
// visual comparison of overlapping lifespans — not as a binding modern historical chronology.

export const DATASET_METADATA: DatasetMetadata = {
  title: 'Catholic Scripture Genealogy Explorer: Adam to Jesus, Holy Family, Apostles & Notables',
  sources: [
    "Genesis 4:17–24 (Cain's collateral line)",
    "Genesis 5:1–32; 9:28–29 (Seth's line: Adam to Noah)",
    'Genesis 10 (Table of Nations — summary context)',
    'Genesis 11:10–32 (Shem to Terah, Abram, Nahor, Haran)',
    "Genesis 16; 19:36–38; 21:5; 22:20–24; 25:1–26; 35:22–28; 47:28 (Abraham's household & sons)",
    'Genesis 38; 46:11–12; Exodus 6:16–23; Ruth 4:18–22; 1 Chronicles 2–3 (Judah to David, Levi/Moses, omitted kings)',
    '1–2 Samuel; 1–2 Kings; 2 Chronicles; Prophets; Tobit; Judith; 1–2 Maccabees (73-book Catholic canon)',
    'Matthew 1:1–25 (royal line from Abraham via Solomon & Jacob to Joseph & Jesus)',
    'Luke 1:5–56; 2:25–38; 3:23–38 (Visitation, Zechariah/Elizabeth, ascending Nathan line to Adam)',
    'Gospels & Acts 1:13–26; 12:2; 15; Gal 1:19; Col 4:10–14 (The Twelve, St. Matthias, St. Paul & NT figures)',
    'Early Church Tradition: Protoevangelium of James (Sts. Joachim & Anne, feast July 26); Julius Africanus (Eusebius, HE 1.7); St. Jerome (De perpetua virginitate B. Mariae); St. John Damascene',
  ],
  doctrinalNote:
    'Catholic teaching distinguishes levels of authority: (1) Divine Revelation / Dogma (e.g., Jesus’ virginal conception, Davidic identity, Mary’s perpetual virginity & Immaculate Conception), (2) Canonical Scripture (73 books, including deuterocanonical Tobit, Judith, and Maccabees), (3) Liturgical Tradition (e.g., Sts. Joachim & Anne, feast July 26), and (4) Theological Hypotheses / Harmonizations (e.g., Julius Africanus’s levirate theory, Luke 3 as Mary’s line, Panther–Barpanther).',
}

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
const RAW_PEOPLE: Omit<Person, 'primaryLocation' | 'locationHistory'>[] = [
  // --- Generation 1 ---
  {
    id: 'adam',
    name: 'Adam',
    vulgateName: 'Adam',
    era: 'antediluvian',
    branch: 'covenant',
    generation: 1,
    fatherId: null,
    motherName: null,
    spouseNames: ['Eve'],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 2:7; 5:1–5; Luke 3:38',
    nrsvAgeAtSon: 130,
    nrsvRemaining: 800,
    nrsvTotal: 930,
    vulgateAgeAtSon: 130,
    vulgateRemaining: 800,
    vulgateTotal: 930,
    amBirth: 0,
    amDeath: 930,
    summary:
      "First human ancestor; covenant line continues through Seth after Cain's exile and Abel's death.",
    note: "CCC 390 affirms the Fall as a primeval event expressed in figurative language. In the Masoretic/NRSV-CE arithmetic, Adam is 130 at Seth's birth; older summaries note the Septuagint records 230.",
    lxxNote:
      "Septuagint gives age 230 at Seth's birth (vs. 130 in MT/Vulgate), shifting antediluvian totals.",
    tags: ['Patriarch', 'First Creation', 'Luke 3:38'],
  },

  // --- Cain's separate line (Genesis 4:17–24) ---
  {
    id: 'cain',
    name: 'Cain',
    vulgateName: 'Cain',
    era: 'antediluvian',
    branch: 'cain',
    generation: 2,
    fatherId: 'adam',
    motherName: 'Eve',
    spouseNames: ['Unnamed wife (Gen 4:17)'],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 4:1–17',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary:
      'Eldest son of Adam and Eve; builder of a city named after his son Enoch. Distinct from the line leading to Abraham.',
    note: "Genesis 4 separates Cain's family branch from the Sethite genealogy of Genesis 5. Abel (Gen 4:2–8), Cain's slain brother, left no descendants.",
    tags: ['Cainite Line', 'Genesis 4'],
  },
  {
    id: 'enoch-cain',
    name: 'Enoch (son of Cain)',
    vulgateName: 'Henoch',
    era: 'antediluvian',
    branch: 'cain',
    generation: 3,
    fatherId: 'cain',
    motherName: null,
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 4:17–18',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary: 'Son of Cain; not to be confused with Enoch son of Jared (Gen 5:18–24).',
    note: 'Genesis 4:17 names the first city after this Enoch.',
    tags: ['Cainite Line'],
  },
  {
    id: 'irad',
    name: 'Irad',
    vulgateName: 'Irad',
    era: 'antediluvian',
    branch: 'cain',
    generation: 4,
    fatherId: 'enoch-cain',
    motherName: null,
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 4:18',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary: 'Son of Enoch (Cainite line) and father of Mehujael.',
    note: 'Listed without lifespan figures in Genesis 4.',
    tags: ['Cainite Line'],
  },
  {
    id: 'mehujael',
    name: 'Mehujael',
    vulgateName: 'Maviael',
    era: 'antediluvian',
    branch: 'cain',
    generation: 5,
    fatherId: 'irad',
    motherName: null,
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 4:18',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary: "Son of Irad and father of Methushael in Cain's branch.",
    note: 'Listed without lifespan figures in Genesis 4.',
    tags: ['Cainite Line'],
  },
  {
    id: 'methushael',
    name: 'Methushael',
    vulgateName: 'Mathusael',
    era: 'antediluvian',
    branch: 'cain',
    generation: 6,
    fatherId: 'mehujael',
    motherName: null,
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 4:18',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary: 'Son of Mehujael and father of Lamech (Cainite line).',
    note: 'Distinct from Methuselah, son of Enoch in the Sethite line.',
    tags: ['Cainite Line'],
  },
  {
    id: 'lamech-cain',
    name: 'Lamech (Cainite)',
    vulgateName: 'Lamech',
    era: 'antediluvian',
    branch: 'cain',
    generation: 7,
    fatherId: 'methushael',
    motherName: null,
    spouseNames: ['Adah', 'Zillah'],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 4:18–24',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary:
      'Son of Methushael; first polygamist named in Scripture. Father of Jabal, Jubal, Tubal-cain, and Naamah.',
    note: 'Distinct from Lamech son of Methuselah (father of Noah, Gen 5:25–31). Pronounces the vengeance song of Gen 4:23–24 (contrasted by Jesus in Matt 18:21–22).',
    childrenSummary: [
      'Jabal (tents & livestock)',
      'Jubal (lyre & pipe)',
      'Tubal-cain (bronze & iron)',
      'Naamah (daughter)',
    ],
    tags: ['Cainite Line'],
  },

  // --- Seth's line (Genesis 5:1–32) ---
  {
    id: 'seth',
    name: 'Seth',
    vulgateName: 'Seth',
    era: 'antediluvian',
    branch: 'covenant',
    generation: 2,
    fatherId: 'adam',
    motherName: 'Eve',
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 4:25; 5:3–8; Luke 3:38',
    nrsvAgeAtSon: 105,
    nrsvRemaining: 807,
    nrsvTotal: 912,
    vulgateAgeAtSon: 105,
    vulgateRemaining: 807,
    vulgateTotal: 912,
    amBirth: 130,
    amDeath: 1042,
    summary:
      "Appointed by God 'in place of Abel'; head of the ancestral line leading to Noah and Abraham.",
    note: 'NRSV-CE and Vulgate agree on all ages (105 / 807 / 912).',
    tags: ['Covenant Line', 'Genesis 5', 'Luke 3:38'],
  },
  {
    id: 'enosh',
    name: 'Enosh',
    vulgateName: 'Enos',
    era: 'antediluvian',
    branch: 'covenant',
    generation: 3,
    fatherId: 'seth',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 4:26; 5:6–11; Luke 3:38',
    nrsvAgeAtSon: 90,
    nrsvRemaining: 815,
    nrsvTotal: 905,
    vulgateAgeAtSon: 90,
    vulgateRemaining: 815,
    vulgateTotal: 905,
    amBirth: 235,
    amDeath: 1140,
    summary: "Son of Seth. In his days 'people began to invoke the name of the Lord' (Gen 4:26).",
    note: 'NRSV-CE and Vulgate agree on all ages (90 / 815 / 905).',
    tags: ['Covenant Line', 'Genesis 5', 'Luke 3:38'],
  },
  {
    id: 'kenan',
    name: 'Kenan',
    vulgateName: 'Cainan',
    era: 'antediluvian',
    branch: 'covenant',
    generation: 4,
    fatherId: 'enosh',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 5:9–14; Luke 3:37',
    nrsvAgeAtSon: 70,
    nrsvRemaining: 840,
    nrsvTotal: 910,
    vulgateAgeAtSon: 70,
    vulgateRemaining: 840,
    vulgateTotal: 910,
    amBirth: 325,
    amDeath: 1235,
    summary:
      'Antediluvian son of Enosh — present in Masoretic, Vulgate, Septuagint, and Luke 3:37.',
    note: 'Do not confuse with the post-Flood Cainan placed between Arpachshad and Shelah in the Septuagint and Luke 3:36.',
    tags: ['Covenant Line', 'Genesis 5', 'Luke 3:37'],
  },
  {
    id: 'mahalalel',
    name: 'Mahalalel',
    vulgateName: 'Malaleel',
    era: 'antediluvian',
    branch: 'covenant',
    generation: 5,
    fatherId: 'kenan',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 5:12–17; Luke 3:37',
    nrsvAgeAtSon: 65,
    nrsvRemaining: 830,
    nrsvTotal: 895,
    vulgateAgeAtSon: 65,
    vulgateRemaining: 830,
    vulgateTotal: 895,
    amBirth: 395,
    amDeath: 1290,
    summary: 'Son of Kenan and father of Jared.',
    note: 'NRSV-CE and Vulgate agree on all ages (65 / 830 / 895).',
    tags: ['Covenant Line', 'Genesis 5', 'Luke 3:37'],
  },
  {
    id: 'jared',
    name: 'Jared',
    vulgateName: 'Jared',
    era: 'antediluvian',
    branch: 'covenant',
    generation: 6,
    fatherId: 'mahalalel',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 5:15–20; Luke 3:37',
    nrsvAgeAtSon: 162,
    nrsvRemaining: 800,
    nrsvTotal: 962,
    vulgateAgeAtSon: 162,
    vulgateRemaining: 800,
    vulgateTotal: 962,
    amBirth: 460,
    amDeath: 1422,
    summary:
      'Son of Mahalalel and father of Enoch; second-longest lifespan recorded in Genesis (962 years).',
    note: 'NRSV-CE and Vulgate agree on all ages (162 / 800 / 962).',
    tags: ['Covenant Line', 'Genesis 5', 'Luke 3:37'],
  },
  {
    id: 'enoch',
    name: 'Enoch',
    vulgateName: 'Henoch',
    era: 'antediluvian',
    branch: 'covenant',
    generation: 7,
    fatherId: 'jared',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 5:18–24; Heb 11:5; Luke 3:37',
    nrsvAgeAtSon: 65,
    nrsvRemaining: 300,
    nrsvTotal: 365,
    vulgateAgeAtSon: 65,
    vulgateRemaining: 300,
    vulgateTotal: 365,
    amBirth: 622,
    amDeath: 987,
    summary: "Walked with God and was taken without the formula 'and he died' (Gen 5:24).",
    note: 'His 365-year span is distinctive in Genesis 5. Remembered in Hebrews 11:5 as pleasing God by faith.',
    tags: ['Covenant Line', 'Taken by God', 'Luke 3:37'],
  },
  {
    id: 'methuselah',
    name: 'Methuselah',
    vulgateName: 'Mathusala',
    era: 'antediluvian',
    branch: 'covenant',
    generation: 8,
    fatherId: 'enoch',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 5:21–27; Luke 3:37',
    nrsvAgeAtSon: 187,
    nrsvRemaining: 782,
    nrsvTotal: 969,
    vulgateAgeAtSon: 187,
    vulgateRemaining: 782,
    vulgateTotal: 969,
    amBirth: 687,
    amDeath: 1656,
    summary:
      'Son of Enoch and grandfather of Noah; longest recorded lifespan in Scripture (969 years).',
    note: 'In Masoretic/NRSV-CE arithmetic, his 969th year coincides with the year of the Flood (AM 1656).',
    tags: ['Covenant Line', 'Longest Lifespan', 'Luke 3:37'],
  },
  {
    id: 'lamech',
    name: 'Lamech',
    vulgateName: 'Lamech',
    era: 'antediluvian',
    branch: 'covenant',
    generation: 9,
    fatherId: 'methuselah',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 5:25–31; Luke 3:36',
    nrsvAgeAtSon: 182,
    nrsvRemaining: 595,
    nrsvTotal: 777,
    vulgateAgeAtSon: 182,
    vulgateRemaining: 595,
    vulgateTotal: 777,
    amBirth: 874,
    amDeath: 1651,
    summary:
      'Son of Methuselah and father of Noah, whom he named in hope of relief from toil (Gen 5:29).',
    note: 'Distinct from Cainite Lamech (Gen 4:18–24). NRSV-CE and Vulgate agree on all ages (182 / 595 / 777).',
    tags: ['Covenant Line', 'Genesis 5', 'Luke 3:36'],
  },
  {
    id: 'noah',
    name: 'Noah',
    vulgateName: 'Noe',
    era: 'antediluvian',
    branch: 'covenant',
    generation: 10,
    fatherId: 'lamech',
    motherName: null,
    spouseNames: ['Unnamed wife (Gen 7:7)'],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 5:29–32; 6–9; 9:28–29; Luke 3:36',
    nrsvAgeAtSon: 500,
    nrsvRemaining: 450,
    nrsvTotal: 950,
    vulgateAgeAtSon: 500,
    vulgateRemaining: 450,
    vulgateTotal: 950,
    amBirth: 1056,
    amDeath: 2006,
    summary:
      'Righteous patriarch of the Flood and the universal covenant of the rainbow (Gen 9:8–17). Father of Shem, Ham, and Japheth.',
    note: 'Genesis 5:32 states Noah was 500 when he began to father Shem, Ham, and Japheth — it does not require all three to be born in the exact same year. Total lifespan: 950 years (Gen 9:28–29).',
    tags: ['Covenant Line', 'Flood Covenant', 'Luke 3:36'],
  },

  // --- Noah's other sons (Genesis 10 summary) ---
  {
    id: 'japheth',
    name: 'Japheth',
    vulgateName: 'Japheth',
    era: 'post-flood',
    branch: 'noah-collateral',
    generation: 11,
    fatherId: 'noah',
    motherName: null,
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 5:32; 10:2–5',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary:
      'Son of Noah; ancestor of the northern/coastland peoples in the Table of Nations (Gen 10:2–5).',
    note: 'Genesis 10 maps peoples and nations geographically rather than serving as a single unbroken personal family tree.',
    childrenSummary: ['Gomer', 'Magog', 'Madai', 'Javan', 'Tubal', 'Meshech', 'Tiras'],
    tags: ['Table of Nations'],
  },
  {
    id: 'ham',
    name: 'Ham',
    vulgateName: 'Cham',
    era: 'post-flood',
    branch: 'noah-collateral',
    generation: 11,
    fatherId: 'noah',
    motherName: null,
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 5:32; 10:6–20',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary:
      'Son of Noah; ancestor of Cush, Egypt (Mizraim), Put, and Canaan in the Table of Nations (Gen 10:6–20).',
    note: 'Genesis 10 presents ethnic and geopolitical relationships among ancient Near Eastern peoples.',
    childrenSummary: ['Cush', 'Egypt (Mizraim)', 'Put', 'Canaan'],
    tags: ['Table of Nations'],
  },

  // --- Post-Flood Shemite line (Genesis 11:10–26) ---
  {
    id: 'shem',
    name: 'Shem',
    vulgateName: 'Sem',
    era: 'post-flood',
    branch: 'covenant',
    generation: 11,
    fatherId: 'noah',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 10:21–31; 11:10–11; Luke 3:36',
    nrsvAgeAtSon: 100,
    nrsvRemaining: 500,
    nrsvTotal: 600,
    vulgateAgeAtSon: 100,
    vulgateRemaining: 500,
    vulgateTotal: 600,
    amBirth: 1558,
    amDeath: 2158,
    summary:
      'Son of Noah blessed by his father (Gen 9:26); ancestor of the Shemite line leading to Abraham.',
    note: 'Genesis 11:10 states Shem was 100 when he fathered Arpachshad, two years after the Flood (Flood = AM 1656 → Arpachshad = AM 1658 → Shem born AM 1558). Other sons in Gen 10:22: Elam, Asshur, Lud, Aram.',
    childrenSummary: ['Elam', 'Asshur', 'Arpachshad (covenant line)', 'Lud', 'Aram'],
    tags: ['Covenant Line', 'Genesis 11', 'Luke 3:36'],
  },
  {
    id: 'arpachshad',
    name: 'Arpachshad',
    vulgateName: 'Arphaxad',
    era: 'post-flood',
    branch: 'covenant',
    generation: 12,
    fatherId: 'shem',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 11:10–13; Luke 3:36',
    nrsvAgeAtSon: 35,
    nrsvRemaining: 403,
    nrsvTotal: 438,
    vulgateAgeAtSon: 35,
    vulgateRemaining: 303,
    vulgateTotal: 338,
    amBirth: 1658,
    amDeath: 2096,
    summary:
      'Born to Shem two years after the Flood. Key textual variant site between MT/Vulgate and Septuagint/Luke.',
    note: 'Notable verified difference: NRSV-CE (MT) records 403 remaining years (438 total), whereas the Vulgate records 303 remaining years (338 total). In addition, the Septuagint and Luke 3:36 insert a post-Flood Cainan between Arpachshad and Shelah.',
    lxxNote:
      'Septuagint & Luke 3:36 place a post-Flood Cainan between Arpachshad and Shelah (not present in MT/Vulgate Genesis 11).',
    tags: ['Covenant Line', 'Textual Variant', 'Luke 3:36'],
  },
  {
    id: 'cainan-post-flood',
    name: 'Cainan (post-Flood, LXX / Luke)',
    vulgateName: 'Cainan',
    era: 'post-flood',
    branch: 'textual-lxx',
    generation: 12.5,
    fatherId: 'arpachshad',
    motherName: null,
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Luke 3:36 (Septuagint Gen 11:12–13)',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary:
      'Included between Arpachshad and Shelah in Luke 3:36 and the Septuagint; absent from Masoretic and Vulgate Genesis 11.',
    note: "Catholic commentators such as St. Bede and St. Thomas Aquinas (Catena Aurea in Lucam) explain Luke's inclusion through the Septuagint textual tradition. Do not confuse with the antediluvian Kenan/Cainan of Gen 5:9–14.",
    lxxNote:
      'LXX-specific witness; Septuagint ages are omitted here rather than blended with Masoretic figures.',
    tags: ['Luke 3:36', 'Septuagint Witness', 'Textual Variant'],
  },
  {
    id: 'shelah',
    name: 'Shelah',
    vulgateName: 'Sale',
    era: 'post-flood',
    branch: 'covenant',
    generation: 13,
    fatherId: 'arpachshad',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 11:12–15; Luke 3:35',
    nrsvAgeAtSon: 30,
    nrsvRemaining: 403,
    nrsvTotal: 433,
    vulgateAgeAtSon: 30,
    vulgateRemaining: 403,
    vulgateTotal: 433,
    amBirth: 1693,
    amDeath: 2126,
    summary:
      'Grandson of Shem in MT/Vulgate (great-grandson via Cainan in Luke 3:35–36 / Septuagint).',
    note: 'NRSV-CE and Vulgate agree on all ages (30 / 403 / 433).',
    tags: ['Covenant Line', 'Genesis 11', 'Luke 3:35'],
  },
  {
    id: 'eber',
    name: 'Eber',
    vulgateName: 'Heber',
    era: 'post-flood',
    branch: 'covenant',
    generation: 14,
    fatherId: 'shelah',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 10:21, 25; 11:14–17; Luke 3:35',
    nrsvAgeAtSon: 34,
    nrsvRemaining: 430,
    nrsvTotal: 464,
    vulgateAgeAtSon: 34,
    vulgateRemaining: 430,
    vulgateTotal: 464,
    amBirth: 1723,
    amDeath: 2187,
    summary:
      "Eponymous ancestor traditionally associated with the term 'Hebrew'; father of Peleg and Joktan (Gen 10:25).",
    note: 'NRSV-CE and Vulgate agree on all ages (34 / 430 / 464).',
    childrenSummary: ['Peleg (covenant line)', 'Joktan (Gen 10:25–29)'],
    tags: ['Covenant Line', 'Genesis 11', 'Luke 3:35'],
  },
  {
    id: 'peleg',
    name: 'Peleg',
    vulgateName: 'Phaleg',
    era: 'post-flood',
    branch: 'covenant',
    generation: 15,
    fatherId: 'eber',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 10:25; 11:16–19; Luke 3:35',
    nrsvAgeAtSon: 30,
    nrsvRemaining: 209,
    nrsvTotal: 239,
    vulgateAgeAtSon: 30,
    vulgateRemaining: 209,
    vulgateTotal: 239,
    amBirth: 1757,
    amDeath: 1996,
    summary: "Named Peleg ('division') because 'in his days the earth was divided' (Gen 10:25).",
    note: 'NRSV-CE and Vulgate agree on all ages (30 / 209 / 239). Notice the sharper drop in recorded lifespans from Peleg onward.',
    tags: ['Covenant Line', 'Genesis 11', 'Luke 3:35'],
  },
  {
    id: 'reu',
    name: 'Reu',
    vulgateName: 'Reu',
    era: 'post-flood',
    branch: 'covenant',
    generation: 16,
    fatherId: 'peleg',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 11:18–21; Luke 3:35',
    nrsvAgeAtSon: 32,
    nrsvRemaining: 207,
    nrsvTotal: 239,
    vulgateAgeAtSon: 32,
    vulgateRemaining: 207,
    vulgateTotal: 239,
    amBirth: 1787,
    amDeath: 2026,
    summary: 'Son of Peleg and father of Serug.',
    note: 'NRSV-CE and Vulgate agree on all ages (32 / 207 / 239).',
    tags: ['Covenant Line', 'Genesis 11', 'Luke 3:35'],
  },
  {
    id: 'serug',
    name: 'Serug',
    vulgateName: 'Sarug',
    era: 'post-flood',
    branch: 'covenant',
    generation: 17,
    fatherId: 'reu',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 11:20–23; Luke 3:35',
    nrsvAgeAtSon: 30,
    nrsvRemaining: 200,
    nrsvTotal: 230,
    vulgateAgeAtSon: 30,
    vulgateRemaining: 200,
    vulgateTotal: 230,
    amBirth: 1819,
    amDeath: 2049,
    summary: 'Son of Reu and father of Nahor (grandfather of Terah).',
    note: 'NRSV-CE and Vulgate agree on all ages (30 / 200 / 230).',
    tags: ['Covenant Line', 'Genesis 11', 'Luke 3:35'],
  },
  {
    id: 'nahor-elder',
    name: 'Nahor (the Elder)',
    vulgateName: 'Nachor',
    era: 'post-flood',
    branch: 'covenant',
    generation: 18,
    fatherId: 'serug',
    motherName: null,
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 11:22–25; Luke 3:34',
    nrsvAgeAtSon: 29,
    nrsvRemaining: 119,
    nrsvTotal: 148,
    vulgateAgeAtSon: 29,
    vulgateRemaining: 119,
    vulgateTotal: 148,
    amBirth: 1849,
    amDeath: 1997,
    summary: "Grandfather of Abraham; not to be confused with Abraham's brother Nahor.",
    note: 'NRSV-CE and Vulgate agree on all ages (29 / 119 / 148).',
    tags: ['Covenant Line', 'Genesis 11', 'Luke 3:34'],
  },
  {
    id: 'terah',
    name: 'Terah',
    vulgateName: 'Thare',
    era: 'post-flood',
    branch: 'covenant',
    generation: 19,
    fatherId: 'nahor-elder',
    motherName: null,
    spouseNames: ['Unnamed mother(s) (cf. Gen 20:12)'],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 11:24–32; Josh 24:2; Luke 3:34',
    nrsvAgeAtSon: 70,
    nrsvRemaining: 135,
    nrsvTotal: 205,
    vulgateAgeAtSon: 70,
    vulgateRemaining: null,
    vulgateTotal: 205,
    amBirth: 1878,
    amDeath: 2083,
    summary:
      'Father of Abram (Abraham), Nahor, and Haran; led the family from Ur of the Chaldeans to Haran.',
    note: 'Genesis 11:26 gives 70 when Terah began fathering his three named sons (order does not guarantee birth order). Total lifespan of 205 years is given in Gen 11:32. Joshua 24:2 notes his household had served other gods.',
    tags: ['Covenant Line', 'Genesis 11', 'Luke 3:34'],
  },

  // --- Terah's household & Abraham's generation ---
  {
    id: 'haran',
    name: 'Haran',
    vulgateName: 'Aran',
    era: 'patriarchal',
    branch: 'terah-collateral',
    generation: 20,
    fatherId: 'terah',
    motherName: null,
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 11:26–29',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary:
      'Brother of Abram who died in Ur of the Chaldeans before his father Terah; father of Lot, Milcah, and Iscah.',
    note: "His daughter Milcah married his brother Nahor, linking both branches back into Isaac's marriage to Rebekah.",
    tags: ["Terah's House"],
  },
  {
    id: 'nahor-brother',
    name: 'Nahor (brother of Abram)',
    vulgateName: 'Nachor',
    era: 'patriarchal',
    branch: 'terah-collateral',
    generation: 20,
    fatherId: 'terah',
    motherName: null,
    spouseNames: ['Milcah (daughter of Haran)', 'Reumah / Roma (concubine)'],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 11:26–29; 22:20–24',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary: "Brother of Abram and grandfather of Rebekah (Isaac's wife) and Laban.",
    note: 'Genesis 22:20–24 names 8 sons by Milcah (Uz, Buz, Kemuel, Chesed, Hazo, Pildash, Jidlaph, Bethuel) and 4 by Reumah/Roma (Tebah, Gaham, Tahash, Maacah).',
    childrenSummary: [
      'By Milcah: Uz, Buz, Kemuel, Chesed, Hazo, Pildash, Jidlaph, Bethuel',
      'By Reumah/Roma: Tebah, Gaham, Tahash, Maacah',
    ],
    tags: ["Terah's House", 'Genesis 22'],
  },
  {
    id: 'abraham',
    name: 'Abraham (Abram)',
    vulgateName: 'Abraham (Abram)',
    era: 'patriarchal',
    branch: 'covenant',
    generation: 20,
    fatherId: 'terah',
    motherName: null,
    spouseNames: ['Sarah (Sarai)', 'Hagar (Egyptian servant)', 'Keturah'],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 11:26–25:10; Rom 4; Gal 3; Luke 3:34',
    nrsvAgeAtSon: 100,
    nrsvRemaining: 75,
    nrsvTotal: 175,
    vulgateAgeAtSon: 100,
    vulgateRemaining: 75,
    vulgateTotal: 175,
    amBirth: 1948,
    amDeath: 2123,
    summary:
      'Our father in faith. Called from Haran to Canaan; fathered Ishmael (age 86), Isaac (age 100), and six sons by Keturah.',
    note: "Total lifespan: 175 years (Gen 25:7). Sarah lived 127 years (Gen 23:1). Timeline bar uses Terah's age 70 (AM 1948) purely as a Gen 11:26 anchor — Genesis 11:32 & Acts 7:4 indicate Abram may have been born later in Terah's life.",
    tags: ['Covenant Line', 'Patriarch', 'Father in Faith', 'Luke 3:34'],
  },
  {
    id: 'lot',
    name: 'Lot',
    vulgateName: 'Lot',
    era: 'patriarchal',
    branch: 'terah-collateral',
    generation: 21,
    fatherId: 'haran',
    motherName: null,
    spouseNames: ['Unnamed wife (Gen 19:26)'],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 11:27, 31; 13; 19:36–38',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary:
      'Nephew of Abraham who journeyed with him into Canaan and settled near Sodom; father of Moab and Ben-ammi.',
    note: "Genesis 19:36–38 identifies Lot's two sons — Moab and Ben-ammi — as ancestors of the Moabites and Ammonites.",
    childrenSummary: ['Moab (ancestor of Moabites)', 'Ben-ammi (ancestor of Ammonites)'],
    tags: ["Terah's House", 'Genesis 19'],
  },
  {
    id: 'milcah',
    name: 'Milcah',
    vulgateName: 'Melcha',
    era: 'patriarchal',
    branch: 'terah-collateral',
    generation: 21,
    fatherId: 'haran',
    motherName: null,
    spouseNames: ['Nahor (brother of Abram)'],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 11:29; 22:20–23',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary:
      'Daughter of Haran, sister of Lot and Iscah, wife of Nahor, and grandmother of Rebekah.',
    note: "Iscah is also named as Haran's daughter in Gen 11:29.",
    tags: ["Terah's House"],
  },
  {
    id: 'bethuel',
    name: 'Bethuel',
    vulgateName: 'Bathuel',
    era: 'patriarchal',
    branch: 'terah-collateral',
    generation: 21,
    fatherId: 'nahor-brother',
    motherName: 'Milcah',
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 22:22–23; 24:15, 24, 50',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary: 'Son of Nahor and Milcah; Aramean father of Rebekah and Laban.',
    note: 'Genesis 22:20–23 lists seven brothers of Bethuel by Milcah: Uz, Buz, Kemuel, Chesed, Hazo, Pildash, and Jidlaph.',
    tags: ["Terah's House", 'Genesis 22'],
  },
  {
    id: 'rebekah',
    name: 'Rebekah',
    vulgateName: 'Rebecca',
    era: 'patriarchal',
    branch: 'terah-collateral',
    generation: 22,
    fatherId: 'bethuel',
    motherName: null,
    spouseNames: ['Isaac'],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 22:23; 24; 25:20–26',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary:
      'Daughter of Bethuel, sister of Laban, wife of Isaac, and mother of the twins Esau and Jacob.',
    note: 'Her marriage unites the covenant line of Abraham with the household of Nahor and Milcah.',
    tags: ['Matriarch', "Terah's House"],
  },
  {
    id: 'laban',
    name: 'Laban',
    vulgateName: 'Laban',
    era: 'patriarchal',
    branch: 'terah-collateral',
    generation: 22,
    fatherId: 'bethuel',
    motherName: null,
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 24:29; 29:16–30',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary: "Brother of Rebekah and father of Leah and Rachel, Jacob's wives.",
    note: "Genesis 29 records Jacob's service to Laban in Paddan-aram.",
    childrenSummary: ['Leah', 'Rachel'],
    tags: ["Terah's House"],
  },

  // --- Abraham's Close Descendants: Ishmael (Gen 16; 25:12–18) ---
  {
    id: 'ishmael',
    name: 'Ishmael',
    vulgateName: 'Ismael',
    era: 'descendants',
    branch: 'ishmael',
    generation: 21,
    fatherId: 'abraham',
    motherName: 'Hagar',
    spouseNames: ['Egyptian wife (Gen 21:21)'],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 16:15–16; 17:20; 25:12–18',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: 137,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: 137,
    amBirth: 2034,
    amDeath: 2171,
    summary:
      'Firstborn son of Abraham (born when Abraham was 86) by Hagar; father of twelve princes/tribes.',
    note: 'Total lifespan: 137 years (Gen 25:17). God blessed him to become a great nation (Gen 17:20), while affirming the everlasting covenant through Isaac (Gen 17:19–21).',
    childrenSummary: [
      'Nebaioth (Nabaioth)',
      'Kedar (Cedar)',
      'Adbeel',
      'Mibsam (Mabsam)',
      'Mishma (Masma)',
      'Dumah (Duma)',
      'Massa',
      'Hadad (Hadar)',
      'Tema (Thema)',
      'Jetur (Jethur)',
      'Naphish (Naphis)',
      'Kedemah (Cedma)',
    ],
    tags: ["Abraham's Son", 'Twelve Princes', 'Genesis 25'],
  },

  // --- Abraham's Close Descendants: Keturah's line (Gen 25:1–6) ---
  {
    id: 'zimran',
    name: 'Zimran',
    vulgateName: 'Zamran',
    era: 'descendants',
    branch: 'keturah',
    generation: 21,
    fatherId: 'abraham',
    motherName: 'Keturah',
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 25:1–2',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary: 'First-listed son of Abraham and Keturah.',
    note: 'Sent eastward with gifts by Abraham while still living (Gen 25:6).',
    tags: ["Keturah's Line"],
  },
  {
    id: 'jokshan',
    name: 'Jokshan',
    vulgateName: 'Jecsan',
    era: 'descendants',
    branch: 'keturah',
    generation: 21,
    fatherId: 'abraham',
    motherName: 'Keturah',
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 25:2–3',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary: 'Son of Abraham and Keturah; father of Sheba (Saba) and Dedan (Dadan).',
    note: "Dedan's descendants are Asshurim, Letushim, and Leummim (Gen 25:3).",
    childrenSummary: ['Sheba (Saba)', 'Dedan (Dadan) → Asshurim, Letushim, Leummim'],
    tags: ["Keturah's Line"],
  },
  {
    id: 'medan',
    name: 'Medan',
    vulgateName: 'Madan',
    era: 'descendants',
    branch: 'keturah',
    generation: 21,
    fatherId: 'abraham',
    motherName: 'Keturah',
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 25:2',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary: 'Son of Abraham and Keturah.',
    note: 'Named among the six sons of Keturah (Gen 25:1–2).',
    tags: ["Keturah's Line"],
  },
  {
    id: 'midian',
    name: 'Midian',
    vulgateName: 'Madian',
    era: 'descendants',
    branch: 'keturah',
    generation: 21,
    fatherId: 'abraham',
    motherName: 'Keturah',
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 25:2, 4',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary:
      "Son of Abraham and Keturah; ancestor of the Midianites (later connected with Moses' father-in-law Jethro).",
    note: 'Five sons named in Gen 25:4: Ephah, Epher, Hanoch, Abida, Eldaah.',
    childrenSummary: [
      'Ephah (Epha)',
      'Epher (Opher)',
      'Hanoch (Henoch)',
      'Abida',
      'Eldaah (Eldaa)',
    ],
    tags: ["Keturah's Line"],
  },
  {
    id: 'ishbak',
    name: 'Ishbak',
    vulgateName: 'Jesboc',
    era: 'descendants',
    branch: 'keturah',
    generation: 21,
    fatherId: 'abraham',
    motherName: 'Keturah',
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 25:2',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary: 'Son of Abraham and Keturah.',
    note: 'Named among the six sons of Keturah (Gen 25:1–2).',
    tags: ["Keturah's Line"],
  },
  {
    id: 'shuah',
    name: 'Shuah',
    vulgateName: 'Sue',
    era: 'descendants',
    branch: 'keturah',
    generation: 21,
    fatherId: 'abraham',
    motherName: 'Keturah',
    spouseNames: [],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 25:2',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary:
      'Sixth son of Abraham and Keturah (traditionally linked with the Shuhites, cf. Bildad in Job 2:11).',
    note: 'Named among the six sons of Keturah (Gen 25:1–2).',
    tags: ["Keturah's Line"],
  },

  // --- Abraham's Covenant Line: Isaac, Esau, Jacob ---
  {
    id: 'isaac',
    name: 'Isaac',
    vulgateName: 'Isaac',
    era: 'descendants',
    branch: 'covenant',
    generation: 21,
    fatherId: 'abraham',
    motherName: 'Sarah',
    spouseNames: ['Rebekah (daughter of Bethuel)'],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 21:1–5; 22; 24–27; 35:28–29; Luke 3:34',
    nrsvAgeAtSon: 60,
    nrsvRemaining: 120,
    nrsvTotal: 180,
    vulgateAgeAtSon: 60,
    vulgateRemaining: 120,
    vulgateTotal: 180,
    amBirth: 2048,
    amDeath: 2228,
    summary:
      'Son of the promise born when Abraham was 100 and Sarah was 90; bound on Moriah (Gen 22, type of Christ).',
    note: 'Fathered the twins Esau and Jacob at age 60 (Gen 25:26). Total lifespan: 180 years (Gen 35:28).',
    tags: ['Covenant Line', 'Patriarch', 'Akedah (Gen 22)', 'Luke 3:34'],
  },
  {
    id: 'esau',
    name: 'Esau (Edom)',
    vulgateName: 'Esau',
    era: 'descendants',
    branch: 'esau',
    generation: 22,
    fatherId: 'isaac',
    motherName: 'Rebekah',
    spouseNames: ['Judith / Oholibamah, Basemath, Mahalath (Gen 26:34; 28:9; 36:2–3)'],
    isCovenantLine: false,
    isCollateral: true,
    scripturalRef: 'Gen 25:25–34; 27; 36',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: 2108,
    amDeath: null,
    summary: 'Twin brother of Jacob (born first); ancestor of the Edomites (Gen 36).',
    note: "Reconciled with Jacob upon Jacob's return from Paddan-aram (Gen 33).",
    tags: ["Isaac's Son", 'Edom'],
  },
  {
    id: 'jacob',
    name: 'Jacob (Israel)',
    vulgateName: 'Jacob (Israel)',
    era: 'descendants',
    branch: 'covenant',
    generation: 22,
    fatherId: 'isaac',
    motherName: 'Rebekah',
    spouseNames: ['Leah', 'Rachel', 'Bilhah', 'Zilpah'],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 25:26; 28–35; 35:22–26; 47:28; Luke 3:34',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: 147,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: 147,
    amBirth: 2108,
    amDeath: 2255,
    summary:
      'Twin brother of Esau, renamed Israel (Gen 32:28; 35:10). Father of the twelve tribes of Israel and Dinah.',
    note: 'Total lifespan: 147 years (Gen 47:28). The covenant and Messianic line continues through his fourth son, Judah (Gen 49:10; Matt 1:2–3; Luke 3:33–34).',
    childrenSummary: [
      'By Leah: Reuben, Simeon, Levi, Judah (Messianic line), Issachar, Zebulun, Dinah (daughter)',
      'By Rachel: Joseph, Benjamin',
      'By Bilhah: Dan, Naphtali',
      'By Zilpah: Gad, Asher',
    ],
    tags: ['Covenant Line', 'Patriarch', 'Twelve Tribes', 'Luke 3:34'],
  },
  {
    id: 'judah',
    name: 'Judah (with his 11 brothers & Dinah)',
    vulgateName: 'Judas',
    era: 'descendants',
    branch: 'covenant',
    generation: 23,
    fatherId: 'jacob',
    motherName: 'Leah',
    spouseNames: [],
    isCovenantLine: true,
    isCollateral: false,
    scripturalRef: 'Gen 29:35; 35:22–26; 49:10; Luke 3:33',
    nrsvAgeAtSon: null,
    nrsvRemaining: null,
    nrsvTotal: null,
    vulgateAgeAtSon: null,
    vulgateRemaining: null,
    vulgateTotal: null,
    amBirth: null,
    amDeath: null,
    summary:
      "Fourth son of Jacob and Leah; recipient of the royal blessing ('the scepter shall not depart from Judah', Gen 49:10) leading to David and Jesus Christ.",
    note: "Jacob's twelve sons (Gen 35:22–26): Reuben, Simeon, Levi, Judah, Issachar, Zebulun, Joseph, Benjamin, Dan, Naphtali, Gad, Asher. Daughter: Dinah (Gen 34:1).",
    childrenSummary: [
      'Messianic line: Judah → Perez → Hezron → ... → David → Jesus Christ (Luke 3:23–34)',
    ],
    tags: ['Covenant Line', 'Messianic Tribe', 'Luke 3:33'],
  },
]

const ALL_RAW_PEOPLE: Omit<Person, 'primaryLocation' | 'locationHistory'>[] = [
  ...RAW_PEOPLE,
  ...DAVID_TO_JESUS_PEOPLE,
  ...NOTABLES_PEOPLE,
  ...APOSTLES_PEOPLE,
]

const ALL_LOCATION_DATA = {
  ...LOCATION_DATA,
  ...DAVID_TO_JESUS_LOCATIONS,
  ...NOTABLES_LOCATIONS,
  ...APOSTLES_LOCATIONS,
}

export const PEOPLE: Person[] = ALL_RAW_PEOPLE.map((person) => {
  const loc = ALL_LOCATION_DATA[person.id]
  if (!loc) {
    throw new Error(`Missing location data for person ID "${person.id}"`)
  }
  return {
    ...person,
    primaryLocation: loc.primaryLocation,
    locationHistory: loc.locationHistory,
  }
})

// Validate all cross-references at load time
const KNOWN_IDS = new Set(PEOPLE.map((p) => p.id))
for (const person of PEOPLE) {
  if (person.fatherId && !KNOWN_IDS.has(person.fatherId)) {
    throw new Error(`Invalid fatherId "${person.fatherId}" on person "${person.id}"`)
  }
  if (person.motherId && !KNOWN_IDS.has(person.motherId)) {
    throw new Error(`Invalid motherId "${person.motherId}" on person "${person.id}"`)
  }
  for (const link of person.secondaryLinks || []) {
    if (!KNOWN_IDS.has(link.targetId)) {
      throw new Error(`Invalid secondaryLink targetId "${link.targetId}" on person "${person.id}"`)
    }
  }
}

export const READING_GUIDE: ReadingGuideEntry[] = [
  {
    title: 'Catechism of the Catholic Church §390',
    authority: 'Magisterium',
    body: 'The account of the Fall in Genesis 3 uses figurative language, but affirms a primeval event — a deed that took place at the beginning of the history of man. Figurative literary form does not negate the theological reality being taught.',
  },
  {
    title: 'Dei Verbum §§11–12 (Vatican II)',
    authority: 'Ecumenical Council',
    body: 'Because God speaks in Sacred Scripture through human authors, interpreters must examine what the sacred authors intended to affirm and attend to the literary genres of their time, reading Scripture within the living Tradition of the whole Church.',
  },
  {
    title: 'Pontifical Biblical Commission (1948 Letter; Denzinger 3864)',
    authority: 'Magisterial Commission',
    body: 'The literary forms of Genesis 1–11 do not correspond neatly to modern or classical historical categories. These chapters convey fundamental truths of salvation and the origins of humanity and the chosen people in simple, figurative, and popular language.',
  },
  {
    title: 'Pontifical Biblical Commission (1909 Responses; Denzinger 3512–3518)',
    authority: 'Historical Commission',
    body: 'In their historical context, the 1909 responses affirmed an objective historical basis for the opening chapters of Genesis while explicitly recognizing metaphorical and anthropomorphic language.',
  },
  {
    title: "The 'Second Cainan' in Luke 3:36 & Textual Witnesses",
    authority: 'Textual Criticism',
    body: "The Masoretic Text (NRSV-CE) and Vulgate trace Shem → Arpachshad → Shelah. The Septuagint and Luke 3:36 insert a post-Flood Cainan between Arpachshad and Shelah (distinct from Kenan/Cainan of Gen 5:9–14). St. Bede and St. Thomas Aquinas (Catena Aurea in Lucam) explain Luke's reading via the Septuagint tradition. The Church does not require blending the differing textual totals into a single modern timetable.",
  },
  {
    title: "NRSV-CE vs. Vulgate: Arpachshad's Remaining Years",
    authority: 'Textual Note',
    body: 'Genesis 5 agrees identically between NRSV-CE and Vulgate. In Genesis 11:12–13, NRSV-CE gives Arpachshad 403 remaining years (438 total), while the Vulgate gives 303 remaining years (338 total).',
  },
  {
    title: 'Biblical Geography in Genesis 1–36',
    authority: 'Exegesis & Magisterium',
    body: 'Genesis presents locations at distinct levels of specificity. Some places and relations are explicit in the narrative (Ur, Haran, Shechem, Mamre/Hebron/Machpelah, Beersheba, Paddan-aram, Seir/Edom, Peniel), others are unstated (most of Genesis 5 and 11), and several primeval or ancient sites do not map securely onto modern coordinates (Eden, Nod, the plural “mountains of Ararat,” and southern vs. northern proposals for Ur). Per Humani Generis §38 and Dei Verbum §§11–12, textual geography and theological meaning should be distinguished from modern archaeological debate.',
  },
  {
    title: 'Latin & Eastern Catholic Context',
    authority: 'Tradition',
    body: 'Both Latin and Eastern Catholic Churches revere Genesis and the Gospel genealogies in the liturgy — notably during the Nativity cycle (the Genealogy of Christ, Sunday before the Nativity in the Byzantine tradition / December 17 in the Roman Rite). Eastern Catholic Churches traditionally draw heavily on the Septuagint textual lineage alongside the Vulgate/critical Hebrew texts used in the West.',
  },
  {
    title: 'Matthew 1 (Solomon) vs. Luke 3 (Nathan) Genealogies',
    authority: 'Sacred Scripture & Fathers',
    body: 'Matthew 1:1–17 descends from Abraham through David and Solomon in three stylized groups of fourteen generations — compressing four kings of Judah (Ahaziah, Joash, Amaziah between Joram and Uzziah; Jehoiakim between Josiah and Jechoniah). Luke 3:23–38 ascends from Jesus back to Adam and God through David’s son Nathan. Both meet at Shealtiel and Zerubbabel. Julius Africanus (preserved in Eusebius, HE 1.7; repeated by St. Bede) proposed that Jacob (Matt 1:16) was Joseph’s natural father and Heli (Luke 3:23) his legal father by levirate marriage. Neither the Gospel text nor the Magisterium defines one exclusive harmonization.',
  },
  {
    title: 'St. Joseph’s Legal Fatherhood & the Virgin Birth',
    authority: 'Dogma & Scripture',
    body: 'Matthew 1:16 deliberately breaks its formula (“Jacob the father of Joseph, the husband of Mary, of whom [ex hēs, feminine] Jesus was born”) and Luke 3:23 adds “as was thought.” Catholic dogma affirms that Jesus was conceived by the Holy Spirit of the Virgin Mary (CCC 484–507). Through his true marriage to Mary and his naming of the Child (Matt 1:21, 25), St. Joseph is truly Jesus’ legal, familial, and Davidic father — never His biological father.',
  },
  {
    title: 'Genealogy of the Blessed Virgin Mary (Sts. Joachim & Anne)',
    authority: 'Liturgy, Tradition & Dogma',
    body: 'Canonical Scripture does NOT name Mary’s parents or supply a genealogy explicitly labeled as hers. The Church honors Sts. Joachim and Anne in the liturgy (July 26), drawing their names from ancient tradition, especially the 2nd-century Protoevangelium of James (an apocryphal text, not Scripture). The Immaculate Conception defines Mary’s preservation from original sin, not her ancestry. Reading Luke 3 as Mary’s own line (equating Heli with Joachim) and St. John Damascene’s Panther–Barpanther account are later proposals, not dogma.',
  },
  {
    title: 'Apostles’ Families & “Brothers of the Lord”',
    authority: 'Scripture & Patristic Exegesis',
    body: 'The New Testament gives selective family ties for the Apostles: Peter & Andrew (sons of Jonah/John), James & John (sons of Zebedee & Salome), James son of Alphaeus, Judas Iscariot (son of Simon), and Barnabas/Mark (cousins). Most Apostles’ mothers, tribes, and extended lines are unrecorded. Regarding the “brothers of the Lord” (Matt 13:55; Mark 6:3; Gal 1:19), Catholic teaching on Mary’s Perpetual Virginity (CCC 499–500) affirms they were not children of Mary: St. Jerome (West) read them as cousins via Mary of Clopas, while St. Epiphanius and Eastern tradition read them as stepbrothers from an earlier marriage of St. Joseph.',
  },
  {
    title: '73-Book Catholic Canon (Including Deuterocanonicals)',
    authority: 'Ecumenical Council (Trent)',
    body: 'This explorer includes Tobit, Judith, and Judas Maccabeus alongside the proto-canonical Old Testament figures, honoring the complete 73-book Catholic canon defined by the Councils of Hippo (393), Carthage (397), and Trent (1546) (CCC 120).',
  },
]

export const BRANCH_LABELS: Record<BranchFilter, string> = {
  all: 'All Lines (Adam → Jesus, Apostles & Notables)',
  covenant: 'Royal Covenant Line (Adam → Jesus)',
  seth: "Seth's Line (Gen 5)",
  cain: "Cain's Line (Gen 4)",
  shem: 'Shem to Terah (Gen 11)',
  terah: "Terah's House (Lot, Nahor, Rebekah)",
  abraham: 'Abraham & Close Descendants',
  'judah-david': 'Judah to David (Gen 38–Ruth 4)',
  'david-jesus-matthew': 'David to Jesus · Matthew 1 (Solomon Line)',
  'david-jesus-luke': 'David to Jesus · Luke 3 (Nathan Line)',
  'holy-family': 'Holy Family (Jesus, Mary, Joseph & Kin)',
  apostles: 'The Apostles (The Twelve, Matthias & Paul)',
  'ot-notables': 'Major Old Testament Figures',
  'nt-notables': 'Major New Testament Figures',
}

const PERSON_BY_ID = new Map<string, Person>(PEOPLE.map((p) => [p.id, p]))

export function resolvePerson(idOrName: unknown): Person | null {
  if (typeof idOrName !== 'string') return null
  const raw = idOrName.trim().toLowerCase()
  if (!raw) return null
  const exact = PERSON_BY_ID.get(raw)
  if (exact) return exact
  return (
    PEOPLE.find((p) => p.name.toLowerCase() === raw) ||
    PEOPLE.find((p) => p.vulgateName.toLowerCase() === raw) ||
    PEOPLE.find((p) => p.name.toLowerCase().includes(raw)) ||
    PEOPLE.find((p) => p.id.includes(raw)) ||
    null
  )
}

export function getChildren(personId: string): Person[] {
  return PEOPLE.filter((p) => p.fatherId === personId)
}

export function getAncestryPath(personId: string): Person[] {
  const chain: Person[] = []
  const seen = new Set()
  let current = PERSON_BY_ID.get(personId) || null
  while (current && !seen.has(current.id)) {
    seen.add(current.id)
    chain.push(current)
    current = current.fatherId ? PERSON_BY_ID.get(current.fatherId) || null : null
  }
  return chain
}

export function filterPeople({
  branch = 'all',
  search = '',
  showCollateral = true,
  tradition = 'nrsv-ce',
}: FilterOptions = {}): Person[] {
  const q = typeof search === 'string' ? search.trim().toLowerCase() : ''
  return PEOPLE.filter((p) => {
    if (
      p.branch === 'textual-lxx' &&
      tradition !== 'luke-lxx' &&
      branch !== 'shem' &&
      branch !== 'david-jesus-luke' &&
      branch !== 'judah-david' &&
      !q
    ) {
      return false
    }
    if (
      !showCollateral &&
      branch === 'all' &&
      p.isCollateral &&
      p.branch !== 'textual-lxx' &&
      p.branch !== 'luke-nathan' &&
      p.branch !== 'mary-tradition'
    ) {
      return false
    }
    if (branch === 'covenant' && !p.isCovenantLine && p.id !== 'mary') return false
    if (branch === 'seth' && !(p.era === 'antediluvian' && p.isCovenantLine)) return false
    if (branch === 'cain' && p.branch !== 'cain' && p.id !== 'adam') return false
    if (
      branch === 'shem' &&
      !(
        p.era === 'post-flood' &&
        (p.isCovenantLine || p.branch === 'textual-lxx' || p.branch === 'noah-collateral')
      )
    ) {
      return false
    }
    if (
      branch === 'terah' &&
      p.branch !== 'terah-collateral' &&
      !['terah', 'abraham', 'isaac'].includes(p.id)
    ) {
      return false
    }
    if (
      branch === 'abraham' &&
      ![
        'abraham',
        'isaac',
        'ishmael',
        'esau',
        'jacob',
        'judah',
        'joseph-patriarch',
        'zimran',
        'jokshan',
        'medan',
        'midian',
        'ishbak',
        'shuah',
      ].includes(p.id)
    ) {
      return false
    }
    if (
      branch === 'judah-david' &&
      ![
        'judah',
        'perez',
        'hezron',
        'aram',
        'admin-luke',
        'amminadab',
        'nahshon',
        'salmon',
        'boaz',
        'ruth-moabitess',
        'obed',
        'jesse',
        'david',
      ].includes(p.id)
    ) {
      return false
    }
    if (
      branch === 'david-jesus-matthew' &&
      !(
        p.id === 'david' ||
        p.id === 'shealtiel' ||
        p.id === 'zerubbabel' ||
        p.id === 'jesus' ||
        p.id === 'mary' ||
        p.branch === 'royal-matthew' ||
        ['ahaziah-judah', 'joash-judah', 'amaziah-judah', 'jehoiakim-judah'].includes(p.id)
      )
    ) {
      return false
    }
    if (
      branch === 'david-jesus-luke' &&
      !(
        p.id === 'david' ||
        p.id === 'shealtiel' ||
        p.id === 'zerubbabel' ||
        p.id === 'joseph-husband-of-mary' ||
        p.id === 'jesus' ||
        p.id === 'mary' ||
        p.branch === 'luke-nathan'
      )
    ) {
      return false
    }
    if (
      branch === 'holy-family' &&
      p.era !== 'holy-family' &&
      !['jacob-father-of-joseph', 'heli-luke'].includes(p.id)
    ) {
      return false
    }
    if (branch === 'apostles' && p.era !== 'apostles' && p.id !== 'jesus' && p.id !== 'mary') {
      return false
    }
    if (branch === 'ot-notables' && p.branch !== 'ot-notable') return false
    if (branch === 'nt-notables' && p.branch !== 'nt-notable') return false
    if (q) {
      const haystack = [
        p.name,
        p.vulgateName,
        p.summary,
        p.note,
        p.scripturalRef,
        p.primaryLocation,
        ...p.locationHistory.flatMap((loc) => [
          loc.place,
          loc.modernContext,
          loc.role,
          loc.scripturalRef,
          loc.note,
        ]),
        ...(p.tags || []),
        ...(p.childrenSummary || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })
}

export function comparePeople(firstIdOrName: unknown, secondIdOrName: unknown): ComparisonResult {
  const a = resolvePerson(firstIdOrName)
  const b = resolvePerson(secondIdOrName)
  if (!a || !b) {
    return { error: !a ? `Unknown person: ${firstIdOrName}` : `Unknown person: ${secondIdOrName}` }
  }
  const pathA = getAncestryPath(a.id)
  const pathB = getAncestryPath(b.id)
  const setA = new Set(pathA.map((p) => p.id))
  const lca = pathB.find((p) => setA.has(p.id)) || null
  return {
    first: {
      id: a.id,
      name: a.name,
      vulgateName: a.vulgateName,
      generation: a.generation,
      branch: a.branch,
      nrsvTotal: a.nrsvTotal,
      vulgateTotal: a.vulgateTotal,
      scripturalRef: a.scripturalRef,
    },
    second: {
      id: b.id,
      name: b.name,
      vulgateName: b.vulgateName,
      generation: b.generation,
      branch: b.branch,
      nrsvTotal: b.nrsvTotal,
      vulgateTotal: b.vulgateTotal,
      scripturalRef: b.scripturalRef,
    },
    generationDifference: Number((b.generation - a.generation).toFixed(1)),
    lifespanDifferenceNrsv:
      a.nrsvTotal !== null && b.nrsvTotal !== null ? b.nrsvTotal - a.nrsvTotal : null,
    commonAncestor: lca ? { id: lca.id, name: lca.name, generation: lca.generation } : null,
    stepsFromCommonAncestor: lca
      ? {
          first: pathA.findIndex((p) => p.id === lca.id),
          second: pathB.findIndex((p) => p.id === lca.id),
        }
      : null,
    overlapYearsNrsv:
      a.amBirth !== null && a.amDeath !== null && b.amBirth !== null && b.amDeath !== null
        ? Math.max(0, Math.min(a.amDeath, b.amDeath) - Math.max(a.amBirth, b.amBirth))
        : null,
  }
}

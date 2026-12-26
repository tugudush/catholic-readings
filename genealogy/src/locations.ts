import type { LocationEntry } from './types.js'

export interface PersonLocationData {
  primaryLocation: string
  locationHistory: LocationEntry[]
}

const UNSTATED_ANTEDILUVIAN: LocationEntry[] = [
  {
    place: 'Not stated in Genesis',
    role: 'Setting',
    scripturalRef: 'Gen 5',
    certainty: 'unspecified',
    note: 'Genesis 5 records lineage and ages for the Sethite line without naming cities or regions.',
  },
]

const UNSTATED_CAINITE_CITY: LocationEntry[] = [
  {
    place: 'Land of Nod / City of Enoch (implied by lineage)',
    modernContext: 'No agreed modern site',
    role: 'Lineage context',
    scripturalRef: 'Gen 4:16–18',
    certainty: 'unspecified',
    note: 'Genesis 4:18 names this descendant without assigning a separate residence after Cain settled in Nod.',
  },
]

const UNSTATED_POST_FLOOD: LocationEntry[] = [
  {
    place: 'Not stated in Genesis',
    role: 'Setting',
    scripturalRef: 'Gen 11:10–25',
    certainty: 'unspecified',
    note: 'Genesis 11 records ages and descent without naming specific towns before Terah appears in Ur of the Chaldeans.',
  },
]

export const LOCATION_DATA: Record<string, PersonLocationData> = {
  // --- Generation 1 ---
  adam: {
    primaryLocation: 'Garden of Eden → East of Eden',
    locationHistory: [
      {
        place: 'Garden in Eden, in the east',
        modernContext: 'No agreed modern site (Tigris & Euphrates named; Pishon & Gihon debated)',
        role: 'Origin',
        scripturalRef: 'Gen 2:8–14',
        certainty: 'symbolic-textual',
        note: 'Textual geography describes a river dividing into four branches. Catholic interpreters note competing patristic proposals rather than a settled modern map pin.',
      },
      {
        place: 'Outside the Garden (east of Eden)',
        role: 'Exile',
        scripturalRef: 'Gen 3:23–24',
        certainty: 'symbolic-textual',
        note: 'After the Fall, Adam and Eve are sent out to till the ground; cherubim guard the way back from the east.',
      },
    ],
  },

  // --- Cain's line (Genesis 4:16–24) ---
  cain: {
    primaryLocation: 'Land of Nod (east of Eden) → City of Enoch',
    locationHistory: [
      {
        place: 'Field outside Eden',
        role: 'Early life',
        scripturalRef: 'Gen 4:1–8',
        certainty: 'unspecified',
        note: 'No city or modern region is named for the site where Cain killed Abel.',
      },
      {
        place: 'Land of Nod, east of Eden',
        modernContext: 'No agreed modern territory',
        role: 'Settlement',
        scripturalRef: 'Gen 4:16',
        certainty: 'symbolic-textual',
        note: 'The name Nod evokes wandering. Genesis gives orientation only relative to Eden.',
      },
      {
        place: 'City of Enoch',
        modernContext: 'No agreed modern site',
        role: 'Built',
        scripturalRef: 'Gen 4:17',
        certainty: 'unspecified',
        note: 'First city named in Scripture, named after Cain’s son Enoch.',
      },
    ],
  },
  'enoch-cain': {
    primaryLocation: 'City of Enoch (Nod, east of Eden)',
    locationHistory: [
      {
        place: 'City of Enoch, land of Nod',
        modernContext: 'No agreed modern site',
        role: 'Namesake / Origin',
        scripturalRef: 'Gen 4:17',
        certainty: 'unspecified',
        note: 'Cain built a city and named it after this Enoch; distinct from Enoch son of Jared.',
      },
    ],
  },
  irad: {
    primaryLocation: 'Not stated (Cainite lineage)',
    locationHistory: UNSTATED_CAINITE_CITY,
  },
  mehujael: {
    primaryLocation: 'Not stated (Cainite lineage)',
    locationHistory: UNSTATED_CAINITE_CITY,
  },
  methushael: {
    primaryLocation: 'Not stated (Cainite lineage)',
    locationHistory: UNSTATED_CAINITE_CITY,
  },
  'lamech-cain': {
    primaryLocation: 'Not stated (Cainite lineage)',
    locationHistory: UNSTATED_CAINITE_CITY,
  },

  // --- Seth's line (Genesis 5:1–32) ---
  seth: { primaryLocation: 'Not stated in Genesis', locationHistory: UNSTATED_ANTEDILUVIAN },
  enosh: { primaryLocation: 'Not stated in Genesis', locationHistory: UNSTATED_ANTEDILUVIAN },
  kenan: { primaryLocation: 'Not stated in Genesis', locationHistory: UNSTATED_ANTEDILUVIAN },
  mahalalel: { primaryLocation: 'Not stated in Genesis', locationHistory: UNSTATED_ANTEDILUVIAN },
  jared: { primaryLocation: 'Not stated in Genesis', locationHistory: UNSTATED_ANTEDILUVIAN },
  enoch: {
    primaryLocation: 'Not stated in Genesis',
    locationHistory: [
      {
        place: 'Not stated in Genesis',
        role: 'Setting',
        scripturalRef: 'Gen 5:18–24; Heb 11:5',
        certainty: 'unspecified',
        note: 'Scripture states that Enoch walked with God and was taken, without naming an earthly town or region.',
      },
    ],
  },
  methuselah: { primaryLocation: 'Not stated in Genesis', locationHistory: UNSTATED_ANTEDILUVIAN },
  lamech: { primaryLocation: 'Not stated in Genesis', locationHistory: UNSTATED_ANTEDILUVIAN },
  noah: {
    primaryLocation: 'Mountains of Ararat (Ark resting region)',
    locationHistory: [
      {
        place: 'Pre-Flood setting (unstated)',
        role: 'Early life',
        scripturalRef: 'Gen 5:29–6:22',
        certainty: 'unspecified',
        note: 'Genesis does not name where Noah lived or built the ark.',
      },
      {
        place: 'Mountains of Ararat',
        modernContext: 'Ancient Urartu / eastern Anatolian highlands (regional, not a single peak)',
        role: 'Ark landing / Covenant',
        scripturalRef: 'Gen 8:4; 9:8–17',
        certainty: 'regional',
        note: 'Genesis 8:4 uses the plural “mountains of Ararat.” Traditions differ on the exact summit.',
      },
    ],
  },

  // --- Noah's sons (Genesis 10) ---
  japheth: {
    primaryLocation: 'Coastlands & northern peoples (Gen 10:2–5)',
    locationHistory: [
      {
        place: 'Post-Flood dispersal from the Ararat region',
        role: 'Origin',
        scripturalRef: 'Gen 8:4; 9:18–19',
        certainty: 'regional',
      },
      {
        place: 'Coastland peoples (Gomer, Magog, Madai, Javan, Tubal, Meshech, Tiras)',
        modernContext: 'Associated by scholars with Anatolia, the Aegean, and northern regions',
        role: 'Table of Nations',
        scripturalRef: 'Gen 10:2–5',
        certainty: 'regional',
        note: 'Genesis 10 maps broad ancient peoples and territories rather than a single residence.',
      },
    ],
  },
  ham: {
    primaryLocation: 'Cush, Egypt (Mizraim), Put & Canaan; Shinar',
    locationHistory: [
      {
        place: 'Post-Flood dispersal from the Ararat region',
        role: 'Origin',
        scripturalRef: 'Gen 8:4; 9:18–19',
        certainty: 'regional',
      },
      {
        place: 'Cush, Egypt (Mizraim), Put, and Canaan',
        modernContext: 'Northeast Africa, Nile valley, and the Levant',
        role: 'Table of Nations',
        scripturalRef: 'Gen 10:6–19',
        certainty: 'regional',
      },
      {
        place: 'Plain of Shinar (Babel, Erech, Accad)',
        modernContext: 'Southern Mesopotamia / Babylon region',
        role: 'Descendant context (Nimrod)',
        scripturalRef: 'Gen 10:10; 11:2',
        certainty: 'regional',
        note: 'Genesis 10:10 places the beginning of Nimrod’s kingdom (a descendant of Ham via Cush) in Shinar.',
      },
    ],
  },
  shem: {
    primaryLocation: 'Mesha toward Sephar, hill country of the east',
    locationHistory: [
      {
        place: 'Post-Flood dispersal from the Ararat region',
        role: 'Origin',
        scripturalRef: 'Gen 8:4; 9:18–19',
        certainty: 'regional',
      },
      {
        place: 'Elam, Asshur, Aram & Mesha toward Sephar (hill country of the east)',
        modernContext: 'Mesopotamia, Syria, and Arabian/eastern regions (borders debated)',
        role: 'Table of Nations',
        scripturalRef: 'Gen 10:21–31',
        certainty: 'regional',
        note: 'Genesis 10:30 states the eastern hill-country extent for Joktan’s branch of Shem’s descendants.',
      },
    ],
  },

  // --- Shem to Nahor the Elder (Genesis 11:10–25) ---
  arpachshad: {
    primaryLocation: 'Not stated in Genesis',
    locationHistory: [
      {
        place: 'Not stated in Genesis',
        role: 'Setting',
        scripturalRef: 'Gen 11:10–13',
        certainty: 'unspecified',
        note: 'Born two years after the Flood; Genesis names no town or region for Arpachshad himself.',
      },
    ],
  },
  'cainan-post-flood': {
    primaryLocation: 'Not stated (LXX / Luke 3:36 witness)',
    locationHistory: [
      {
        place: 'Not stated in Scripture',
        role: 'Textual witness',
        scripturalRef: 'Luke 3:36; LXX Gen 11:12–13',
        certainty: 'unspecified',
        note: 'No geographical location is given in Luke 3:36 or Septuagint Genesis 11.',
      },
    ],
  },
  shelah: { primaryLocation: 'Not stated in Genesis', locationHistory: UNSTATED_POST_FLOOD },
  eber: {
    primaryLocation: 'Not stated (Gen 10–11 regional context)',
    locationHistory: [
      {
        place: 'Not stated in Genesis',
        role: 'Setting',
        scripturalRef: 'Gen 10:21, 25; 11:14–17',
        certainty: 'unspecified',
        note: 'No personal town is stated; his son Joktan’s descendants are placed between Mesha and Sephar (Gen 10:30).',
      },
    ],
  },
  peleg: {
    primaryLocation: 'Not stated (days of Babel / dispersal context)',
    locationHistory: [
      {
        place: 'Not stated (associated with the division of peoples)',
        modernContext: 'Plain of Shinar / Babel named in the adjoining narrative (Gen 11:1–9)',
        role: 'Narrative context',
        scripturalRef: 'Gen 10:25; 11:1–9, 16–19',
        certainty: 'unspecified',
        note: 'Genesis notes “in his days the earth was divided,” commonly read alongside the Babel scattering in Shinar, though Peleg’s own residence is not stated.',
      },
    ],
  },
  reu: { primaryLocation: 'Not stated in Genesis', locationHistory: UNSTATED_POST_FLOOD },
  serug: { primaryLocation: 'Not stated in Genesis', locationHistory: UNSTATED_POST_FLOOD },
  'nahor-elder': { primaryLocation: 'Not stated in Genesis', locationHistory: UNSTATED_POST_FLOOD },

  // --- Terah's household & Abraham's generation ---
  terah: {
    primaryLocation: 'Ur of the Chaldeans → Haran',
    locationHistory: [
      {
        place: 'Ur of the Chaldeans',
        modernContext:
          'Often identified with southern Iraq (Tell el-Muqayyar); older Catholic commentary also proposed a northern Mesopotamian site',
        role: 'Origin',
        scripturalRef: 'Gen 11:28, 31; Josh 24:2',
        certainty: 'explicit',
        note: 'The biblical name is explicit, while scholarly debate persists between southern and northern identifications.',
      },
      {
        place: 'Haran',
        modernContext: 'Upper Mesopotamia, near the Balikh River (southeastern Turkey)',
        role: 'Settlement & Death',
        scripturalRef: 'Gen 11:31–32',
        certainty: 'explicit',
        note: 'Terah stopped here on the journey toward Canaan and died at age 205.',
      },
    ],
  },
  haran: {
    primaryLocation: 'Ur of the Chaldeans',
    locationHistory: [
      {
        place: 'Ur of the Chaldeans',
        modernContext: 'Southern vs. northern Mesopotamia identification debated',
        role: 'Residence & Death',
        scripturalRef: 'Gen 11:28',
        certainty: 'explicit',
        note: 'Died in the land of his birth before his father Terah departed for Haran.',
      },
    ],
  },
  'nahor-brother': {
    primaryLocation: 'Ur of the Chaldeans → Haran (Aram-naharaim)',
    locationHistory: [
      {
        place: 'Ur of the Chaldeans',
        modernContext: 'Southern vs. northern Mesopotamia debated',
        role: 'Origin',
        scripturalRef: 'Gen 11:26–31',
        certainty: 'explicit',
      },
      {
        place: 'City of Nahor, Aram-naharaim (Haran region)',
        modernContext: 'Upper Mesopotamia',
        role: 'Settlement',
        scripturalRef: 'Gen 24:10; 27:43; 29:4',
        certainty: 'explicit',
        note: 'Genesis 24:10 calls his home “the city of Nahor” in Aram-naharaim; Genesis 27–29 situates the family around Haran.',
      },
    ],
  },
  abraham: {
    primaryLocation: 'Ur → Haran → Canaan (Mamre/Hebron, Beersheba) ↔ Egypt',
    locationHistory: [
      {
        place: 'Ur of the Chaldeans',
        modernContext: 'Southern vs. northern Mesopotamia identification debated',
        role: 'Origin',
        scripturalRef: 'Gen 11:28, 31; 15:7',
        certainty: 'explicit',
      },
      {
        place: 'Haran',
        modernContext: 'Upper Mesopotamia (Balikh River region)',
        role: 'Sojourn & Call',
        scripturalRef: 'Gen 11:31–12:4',
        certainty: 'explicit',
        note: 'Abram departed Haran at age 75 for the land God would show him.',
      },
      {
        place: 'Shechem (oak of Moreh), Canaan',
        role: 'Entry & Altar',
        scripturalRef: 'Gen 12:6–7',
        certainty: 'explicit',
        note: 'First named stop in Canaan, where the Lord appeared to Abram and promised the land.',
      },
      {
        place: 'Hill country between Bethel and Ai',
        role: 'Camp & Altar',
        scripturalRef: 'Gen 12:8',
        certainty: 'explicit',
        note: 'Bethel to the west and Ai to the east.',
      },
      {
        place: 'Negeb → Egypt',
        role: 'Famine sojourn',
        scripturalRef: 'Gen 12:9–20',
        certainty: 'regional',
        note: 'Egypt is named as a broad country; Genesis does not specify the exact town or route.',
      },
      {
        place: 'Bethel / Ai → Oaks of Mamre at Hebron',
        role: 'Primary residence',
        scripturalRef: 'Gen 13:3–4, 18; 18:1',
        certainty: 'explicit',
        note: 'After parting with Lot, Abram settled by the oaks of Mamre at Hebron and built an altar there.',
      },
      {
        place: 'Negeb (between Kadesh & Shur) → Gerar',
        role: 'Sojourn',
        scripturalRef: 'Gen 20:1',
        certainty: 'explicit',
        note: 'Sojourned in Gerar during dealings with King Abimelech; exact modern site of Gerar is not settled by Scripture.',
      },
      {
        place: 'Beersheba',
        role: 'Oath & Residence',
        scripturalRef: 'Gen 21:31–34; 22:19',
        certainty: 'explicit',
        note: 'Named for the covenant well shared with Abimelech; Abraham stayed there many days.',
      },
      {
        place: 'Land of Moriah',
        modernContext: 'Later identified with the Jerusalem temple mount (2 Chr 3:1)',
        role: 'Binding of Isaac',
        scripturalRef: 'Gen 22:2',
        certainty: 'explicit',
      },
      {
        place: 'Cave of Machpelah, east of Mamre (Hebron)',
        role: 'Burial',
        scripturalRef: 'Gen 23:17–20; 25:9–10',
        certainty: 'explicit',
        note: 'Purchased from Ephron the Hittite as a family burial site for Sarah and Abraham.',
      },
    ],
  },
  lot: {
    primaryLocation: 'Ur → Haran → Jordan Plain → Sodom → Zoar',
    locationHistory: [
      {
        place: 'Ur of the Chaldeans → Haran',
        role: 'Origin & Migration',
        scripturalRef: 'Gen 11:31',
        certainty: 'explicit',
      },
      {
        place: 'Canaan (Bethel / Ai, Negeb, Egypt with Abram)',
        role: 'Sojourn',
        scripturalRef: 'Gen 12:4–13:5',
        certainty: 'regional',
      },
      {
        place: 'Plain of the Jordan → Sodom',
        modernContext: 'No agreed modern coordinates for Sodom',
        role: 'Settlement',
        scripturalRef: 'Gen 13:10–12; 19:1',
        certainty: 'explicit',
        note: 'Chose the well-watered Jordan plain extending toward Zoar and moved his tent as far as Sodom.',
      },
      {
        place: 'Zoar → Hill country above Zoar',
        role: 'Refuge',
        scripturalRef: 'Gen 19:22–30',
        certainty: 'explicit',
        note: 'Fled the destruction of Sodom and Gomorrah to Zoar, then dwelt in a cave in the nearby hills.',
      },
    ],
  },
  milcah: {
    primaryLocation: 'Ur of the Chaldeans → Haran (Aram-naharaim)',
    locationHistory: [
      {
        place: 'Ur of the Chaldeans',
        role: 'Origin',
        scripturalRef: 'Gen 11:29–31',
        certainty: 'explicit',
      },
      {
        place: 'Haran / City of Nahor (Aram-naharaim)',
        role: 'Settlement',
        scripturalRef: 'Gen 22:20; 24:10, 15',
        certainty: 'explicit',
      },
    ],
  },
  bethuel: {
    primaryLocation: 'Paddan-aram (City of Nahor, Aram-naharaim)',
    locationHistory: [
      {
        place: 'Paddan-aram / City of Nahor (Aram-naharaim)',
        modernContext: 'Upper Mesopotamia (linked with the Haran region)',
        role: 'Residence',
        scripturalRef: 'Gen 24:10, 15; 25:20',
        certainty: 'explicit',
        note: 'Genesis calls Bethuel “the Aramean of Paddan-aram.”',
      },
    ],
  },
  rebekah: {
    primaryLocation: 'Paddan-aram → Beer-lahai-roi / Canaan → Machpelah',
    locationHistory: [
      {
        place: 'Paddan-aram / City of Nahor (Aram-naharaim)',
        role: 'Origin',
        scripturalRef: 'Gen 24:10, 15; 25:20',
        certainty: 'explicit',
      },
      {
        place: 'Negeb (Beer-lahai-roi area) & Canaan',
        role: 'Marriage & Residence',
        scripturalRef: 'Gen 24:62–67; 25:11; 26:1',
        certainty: 'explicit',
        note: 'Traveled from Aram-naharaim to marry Isaac, who was coming from Beer-lahai-roi; later sojourned in Gerar and Beersheba.',
      },
      {
        place: 'Cave of Machpelah, east of Mamre (Hebron)',
        role: 'Burial',
        scripturalRef: 'Gen 49:31',
        certainty: 'explicit',
      },
    ],
  },
  laban: {
    primaryLocation: 'Paddan-aram (Haran) → Hill country of Gilead',
    locationHistory: [
      {
        place: 'Paddan-aram / Haran (City of Nahor)',
        role: 'Residence',
        scripturalRef: 'Gen 24:29; 27:43; 28:2; 29:4',
        certainty: 'explicit',
      },
      {
        place: 'Hill country of Gilead (Mizpah / Galeed)',
        role: 'Covenant meeting',
        scripturalRef: 'Gen 31:23–55',
        certainty: 'explicit',
        note: 'Pursued Jacob to Gilead, made a boundary covenant at Galeed/Mizpah, and returned home.',
      },
    ],
  },

  // --- Abraham's Close Descendants ---
  ishmael: {
    primaryLocation: 'Hebron → Beersheba → Wilderness of Paran (Havilah to Shur)',
    locationHistory: [
      {
        place: 'Mamre / Hebron area (Canaan)',
        role: 'Birth',
        scripturalRef: 'Gen 16:15–16; 13:18',
        certainty: 'explicit',
      },
      {
        place: 'Wilderness of Beersheba',
        role: 'Departure',
        scripturalRef: 'Gen 21:14',
        certainty: 'explicit',
      },
      {
        place: 'Wilderness of Paran',
        modernContext: 'Sinai / desert region (exact borders unspecified in Genesis)',
        role: 'Settlement',
        scripturalRef: 'Gen 21:21',
        certainty: 'regional',
      },
      {
        place: 'Cave of Machpelah, Hebron',
        role: 'Abraham’s burial',
        scripturalRef: 'Gen 25:9',
        certainty: 'explicit',
        note: 'Joined Isaac to bury Abraham at Machpelah.',
      },
      {
        place: 'From Havilah to Shur (opposite Egypt toward Assyria)',
        role: 'Descendants’ territory',
        scripturalRef: 'Gen 25:18',
        certainty: 'regional',
      },
    ],
  },
  zimran: {
    primaryLocation: 'Canaan → The East Country',
    locationHistory: [
      {
        place: 'Canaan (Abraham’s household)',
        role: 'Birth',
        scripturalRef: 'Gen 25:1–2',
        certainty: 'regional',
      },
      {
        place: '“The east country” (eastward from Isaac)',
        modernContext: 'Unspecified eastern desert/Arabian borderlands',
        role: 'Migration',
        scripturalRef: 'Gen 25:6',
        certainty: 'regional',
      },
    ],
  },
  jokshan: {
    primaryLocation: 'Canaan → The East Country',
    locationHistory: [
      {
        place: 'Canaan (Abraham’s household)',
        role: 'Birth',
        scripturalRef: 'Gen 25:1–3',
        certainty: 'regional',
      },
      {
        place: '“The east country” (eastward from Isaac)',
        role: 'Migration',
        scripturalRef: 'Gen 25:6',
        certainty: 'regional',
      },
    ],
  },
  medan: {
    primaryLocation: 'Canaan → The East Country',
    locationHistory: [
      {
        place: 'Canaan (Abraham’s household)',
        role: 'Birth',
        scripturalRef: 'Gen 25:1–2',
        certainty: 'regional',
      },
      {
        place: '“The east country” (eastward from Isaac)',
        role: 'Migration',
        scripturalRef: 'Gen 25:6',
        certainty: 'regional',
      },
    ],
  },
  midian: {
    primaryLocation: 'Canaan → The East Country (Midianite region)',
    locationHistory: [
      {
        place: 'Canaan (Abraham’s household)',
        role: 'Birth',
        scripturalRef: 'Gen 25:1–4',
        certainty: 'regional',
      },
      {
        place: '“The east country”',
        modernContext: 'Later biblical Midianite lands span Sinai / Transjordan / NW Arabia',
        role: 'Migration',
        scripturalRef: 'Gen 25:6; cf. Exod 2:15',
        certainty: 'regional',
      },
    ],
  },
  ishbak: {
    primaryLocation: 'Canaan → The East Country',
    locationHistory: [
      {
        place: 'Canaan (Abraham’s household)',
        role: 'Birth',
        scripturalRef: 'Gen 25:1–2',
        certainty: 'regional',
      },
      {
        place: '“The east country” (eastward from Isaac)',
        role: 'Migration',
        scripturalRef: 'Gen 25:6',
        certainty: 'regional',
      },
    ],
  },
  shuah: {
    primaryLocation: 'Canaan → The East Country',
    locationHistory: [
      {
        place: 'Canaan (Abraham’s household)',
        role: 'Birth',
        scripturalRef: 'Gen 25:1–2',
        certainty: 'regional',
      },
      {
        place: '“The east country” (traditionally linked with the Shuhites)',
        role: 'Migration',
        scripturalRef: 'Gen 25:6; cf. Job 2:11',
        certainty: 'regional',
      },
    ],
  },
  isaac: {
    primaryLocation: 'Negeb / Beer-lahai-roi → Gerar → Beersheba → Hebron',
    locationHistory: [
      {
        place: 'Canaan / Negeb (Abraham’s household)',
        role: 'Birth',
        scripturalRef: 'Gen 21:1–5',
        certainty: 'regional',
      },
      {
        place: 'Land of Moriah',
        role: 'Akedah (Binding)',
        scripturalRef: 'Gen 22:2',
        certainty: 'explicit',
      },
      {
        place: 'Beer-lahai-roi (Negeb)',
        role: 'Settlement',
        scripturalRef: 'Gen 24:62; 25:11',
        certainty: 'explicit',
      },
      {
        place: 'Gerar',
        modernContext: 'Exact modern site debated',
        role: 'Famine sojourn',
        scripturalRef: 'Gen 26:1–17',
        certainty: 'explicit',
      },
      {
        place: 'Beersheba',
        role: 'Altar & Covenant',
        scripturalRef: 'Gen 26:23–33',
        certainty: 'explicit',
      },
      {
        place: 'Mamre / Kiriath-arba (Hebron) & Cave of Machpelah',
        role: 'Death & Burial',
        scripturalRef: 'Gen 35:27–29',
        certainty: 'explicit',
      },
    ],
  },
  esau: {
    primaryLocation: 'Canaan / Negeb → Hill country of Seir (Edom)',
    locationHistory: [
      {
        place: 'Canaan / Negeb (Isaac’s household)',
        role: 'Birth',
        scripturalRef: 'Gen 25:25–26',
        certainty: 'regional',
      },
      {
        place: 'Hill country of Seir (country of Edom)',
        modernContext:
          'Highlands south/southeast of the Dead Sea (modern borders not drawn in Genesis)',
        role: 'Settlement',
        scripturalRef: 'Gen 32:3; 36:6–8',
        certainty: 'explicit',
        note: 'Moved away from Jacob because their combined flocks were too great for the land of Canaan to support.',
      },
      {
        place: 'Hebron / Cave of Machpelah',
        role: 'Isaac’s burial',
        scripturalRef: 'Gen 35:29',
        certainty: 'explicit',
        note: 'Returned alongside Jacob to bury their father Isaac.',
      },
    ],
  },
  jacob: {
    primaryLocation: 'Beersheba → Paddan-aram → Peniel → Bethel/Hebron → Goshen (Egypt)',
    locationHistory: [
      {
        place: 'Canaan / Negeb (Isaac’s household)',
        role: 'Birth',
        scripturalRef: 'Gen 25:26',
        certainty: 'regional',
      },
      {
        place: 'Beersheba → Bethel (formerly Luz)',
        role: 'Dream & Vow',
        scripturalRef: 'Gen 28:10–19',
        certainty: 'explicit',
      },
      {
        place: 'Haran / Paddan-aram',
        modernContext: 'Upper Mesopotamia',
        role: '20-year sojourn',
        scripturalRef: 'Gen 28:10; 29:4; 31:18, 41',
        certainty: 'explicit',
        note: 'Genesis pairs “toward Haran” (28:10) with “Paddan-aram” (28:2; 31:18).',
      },
      {
        place: 'Gilead (Mizpah) → Mahanaim → Ford of the Jabbok (Peniel)',
        role: 'Return & Wrestling',
        scripturalRef: 'Gen 31:23–49; 32:1–30',
        certainty: 'explicit',
        note: 'Renamed Israel at the ford of the Jabbok and named the place Peniel (“face of God”).',
      },
      {
        place: 'Succoth → Shechem → Bethel → Hebron (Mamre)',
        role: 'Settlement in Canaan',
        scripturalRef: 'Gen 33:17–18; 35:1–15, 27',
        certainty: 'explicit',
        note: 'At Bethel God renewed the covenant promise and confirmed the name Israel.',
      },
      {
        place: 'Beersheba → Land of Goshen, Egypt',
        modernContext: 'Eastern Nile Delta region (broad region in Genesis)',
        role: 'Final sojourn & Death',
        scripturalRef: 'Gen 46:1–29; 47:27–28',
        certainty: 'regional',
        note: 'Died in Egypt at age 147.',
      },
      {
        place: 'Cave of Machpelah, east of Mamre (Hebron)',
        role: 'Burial',
        scripturalRef: 'Gen 50:12–13',
        certainty: 'explicit',
      },
    ],
  },
  judah: {
    primaryLocation: 'Paddan-aram → Canaan (Hebron / Adullam) → Goshen (Egypt)',
    locationHistory: [
      {
        place: 'Paddan-aram',
        role: 'Birth',
        scripturalRef: 'Gen 29:35; 46:15',
        certainty: 'explicit',
      },
      {
        place: 'Canaan (Shechem, Bethel, Hebron area; Adullam & Timnah)',
        role: 'Youth & Household',
        scripturalRef: 'Gen 35:27; 38:1, 12',
        certainty: 'explicit',
        note: 'Moved away from his brothers near Adullam before returning to the household.',
      },
      {
        place: 'Land of Goshen, Egypt',
        role: 'Migration',
        scripturalRef: 'Gen 46:28',
        certainty: 'regional',
        note: 'Sent ahead by Jacob to Joseph to lead the way into Goshen.',
      },
    ],
  },
}

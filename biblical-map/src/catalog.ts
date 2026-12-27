import { GEOGRAPHY } from './geography.js'
import { PLACES } from './places.js'
import { JOURNEY_ROUTES } from './routes.js'
import type {
  BiblicalPlace,
  CertaintyFilter,
  ComparisonResult,
  DatasetMetadata,
  Era,
  EraFilter,
  FilterOptions,
  GuideEntry,
  MapPreset,
  RegionFilter,
} from './types.js'

export { GEOGRAPHY, PLACES, JOURNEY_ROUTES }

export const DATASET_METADATA: DatasetMetadata = {
  title: 'Catholic Scripture Biblical Places Atlas',
  sources: [
    'NRSV-CE & Latin Vulgate / Douay-Rheims place-name witnesses (73-book Catholic canon)',
    'Old Testament historical & deuterocanonical books (Genesis, Exodus, Joshua, Kings, Tobit, Esther, 2 Maccabees)',
    'New Testament Gospels, Acts of the Apostles, Pauline Epistles, Catholic Epistles, and Book of Revelation',
    'Early Christian apostolic catalogs & Church historians (Eusebius of Caesarea, Hippolytus of Rome, Isidore of Seville, Roman Martyrology) clearly distinguished from Scripture',
    'Standard biblical archaeological & UNESCO identifications (distinguishing verified tells from traditional or debated localizations)',
    'Catechism of the Catholic Church (CCC 390, 551–553, 882, 1336) & Dei Verbum 11–12',
  ],
  doctrinalNote:
    'Catholic faith distinguishes defined dogma (e.g., the Incarnation, Resurrection, Real Presence, primacy of Peter) from historical-archaeological identifications. While major cities such as Jerusalem, Bethlehem, Nazareth, Ephesus, Corinth, and Rome are certain, sites such as Eden, the Red Sea crossing, Mount Sinai, Emmaus, and Cana carry traditional, debated, or symbolic-textual status.',
}

export const ERA_LABELS: Record<EraFilter, string> = {
  all: 'All biblical eras',
  'primeval-patriarchs': 'Primeval & Patriarchs (Gen)',
  'exodus-conquest': 'Exodus & Conquest (Exod–Josh)',
  'monarchy-exile': 'Monarchy, Prophets & Exile',
  gospels: 'Gospels & Life of Christ',
  apostolic: 'Acts, Epistles & Revelation',
}

export const REGION_LABELS: Record<RegionFilter, string> = {
  all: 'All regions',
  'holy-land': 'Judea, Samaria & Coast',
  'galilee-north': 'Galilee & Phoenicia',
  transjordan: 'Transjordan (Jordan)',
  'egypt-sinai': 'Egypt & Sinai',
  'mesopotamia-persia': 'Mesopotamia & Persia',
  'syria-anatolia': 'Syria & Asia Minor (Türkiye)',
  'greece-aegean': 'Greece, Cyprus & Aegean',
  'italy-med': 'Italy & Central Med.',
  'iberia-west': 'Hispania (Spain)',
  'black-sea-caucasus': 'Black Sea, Scythia & Armenia',
  'ethiopia-east-africa': 'Ethiopia & East Africa',
  'india-south-asia': 'India & South Asia',
}

export const CERTAINTY_LABELS: Record<CertaintyFilter, string> = {
  all: 'All certainty levels',
  verified: 'Verified site',
  probable: 'Probable identification',
  traditional: 'Traditional site',
  debated: 'Debated candidates',
  'symbolic-textual': 'Textual geography',
}

export const PRESET_LABELS: Record<MapPreset, string> = {
  all: 'Core Biblical World',
  apostles: 'Apostolic World (Spain–India)',
  'holy-land': 'Holy Land Zoom',
  patriarchs: 'Patriarchs & Ur–Canaan',
  exodus: 'Exodus & Sinai',
  exile: 'Assyrian & Babylonian Exile',
  paul: 'St. Paul’s Mediterranean',
}

export const PRESET_BOUNDS: Record<
  MapPreset,
  { minLon: number; maxLon: number; minLat: number; maxLat: number }
> = {
  all: { minLon: 10.5, maxLon: 51.0, minLat: 26.8, maxLat: 44.2 },
  apostles: GEOGRAPHY.bounds,
  'holy-land': { minLon: 33.9, maxLon: 36.6, minLat: 30.8, maxLat: 33.8 },
  patriarchs: { minLon: 33.2, maxLon: 47.6, minLat: 29.8, maxLat: 40.6 },
  exodus: { minLon: 30.8, maxLon: 36.6, minLat: 27.6, maxLat: 32.8 },
  exile: { minLon: 34.0, maxLon: 50.0, minLat: 30.2, maxLat: 37.8 },
  paul: { minLon: 11.5, maxLon: 37.5, minLat: 31.0, maxLat: 42.6 },
}

export const GUIDE_ENTRIES: GuideEntry[] = [
  {
    title: 'Apostolic Journeys: Scripture vs. Tradition',
    authority: 'Sacred Scripture, Eusebius & Early Catalogs',
    body: 'This atlas maps all Twelve Apostles plus St. Paul (13 routes total) and labels each route’s evidentiary basis. Only St. Paul has an extensive missionary itinerary in Acts; Scripture records St. Peter in Judea, Samaria, Joppa, Caesarea, and Antioch, St. John in Samaria (and tradition at Ephesus), and St. James the Greater’s martyrdom in Jerusalem (Acts 12:2). Missions to Spain (James), Scythia/Patras (Andrew), Hierapolis (Philip), Armenia/Persia (Bartholomew, Jude, Simon), Parthia/India (Thomas), Ethiopia (Matthew), Colchis (Matthias), and Ostracine (James the Less) derive from early Church writers and varying regional traditions rather than Acts.',
  },
  {
    title: 'How to Read Archaeological Certainty',
    authority: 'Historical Method & Dei Verbum 12',
    body: 'Every pin on this atlas is graded into five tiers: Verified (unbroken name/inhabitation or definitive inscriptions like Tel Dan, Lystra, or Corinth), Probable (strong archaeological consensus such as Tell el-Muqayyar for Ur), Traditional (honored by ancient Christian veneration without decisive archaeology, e.g., Mount Sinai or Mount Tabor), Debated (multiple serious modern candidates, e.g., Emmaus or Cana), and Textual Geography (locations like Eden whose biblical meaning is theological rather than a modern map pin).',
  },
  {
    title: 'Modern Country Labels & Neutrality',
    authority: 'Cartographic Note',
    body: 'Modern names and country/territory labels exist solely to help readers locate ancient Scripture sites on a present-day map. Ancient Israel, Judah, Philistia, Phoenicia, Moab, Ammon, Mesopotamia, and Roman provinces do not map cleanly onto modern borders. Contested areas (such as Jerusalem, the West Bank, the Gaza Strip, northern Cyprus, and the Golan Heights) are noted plainly for geographic clarity.',
  },
  {
    title: 'Full 73-Book Catholic Canon',
    authority: 'Council of Trent (Session IV) · CCC 120',
    body: 'This atlas includes places highlighted in the deuterocanonical books alongside the protocanonical books — for example Nineveh and Ecbatana (modern Hamadan, Iran) in Tobit, Susa (Shush) in the expanded Esther, and Mount Nebo’s Ark tradition in 2 Maccabees.',
  },
  {
    title: 'Latin & Eastern Catholic Heritage',
    authority: 'Orientalium Ecclesiarum · Unitatis Redintegratio',
    body: 'Many biblical sites preserve unbroken Eastern Christian memory alongside Latin shrines — including St. Catherine’s Monastery at Sinai, the Patriarchates of Jerusalem, Antioch (Antakya), and Alexandria, and churches across Lebanon, Syria, Iraq, Greece, and Cyprus. Biblical names are shown in both NRSV-CE and Latin Vulgate / Douay-Rheims forms.',
  },
]

const PLACE_BY_ID = new Map<string, BiblicalPlace>(PLACES.map((p) => [p.id, p]))
const UNIQUE_COUNTRIES = new Set<string>(
  PLACES.filter((p) => p.certainty !== 'symbolic-textual').map((p) =>
    p.modernCountry.split('(')[0]!.trim(),
  ),
)

export function getCountryCount(): number {
  return UNIQUE_COUNTRIES.size
}

export function resolvePlace(query: string): BiblicalPlace | null {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return null
  const exact = PLACE_BY_ID.get(normalized)
  if (exact) return exact
  return (
    PLACES.find(
      (p) =>
        p.name.toLowerCase() === normalized ||
        p.vulgateName.toLowerCase() === normalized ||
        p.modernName.toLowerCase() === normalized,
    ) ?? null
  )
}

export function filterPlaces(options: FilterOptions = {}): BiblicalPlace[] {
  const era = options.era ?? 'all'
  const region = options.region ?? 'all'
  const certainty = options.certainty ?? 'all'
  const search = (options.search ?? '').trim().toLowerCase()

  return PLACES.filter((place) => {
    if (era !== 'all' && !place.eras.includes(era)) return false
    if (region !== 'all' && place.region !== region) return false
    if (certainty !== 'all' && place.certainty !== certainty) return false
    if (search.length > 0) {
      const haystack = [
        place.name,
        place.vulgateName,
        place.originalName,
        place.modernName,
        place.modernCountry,
        place.modernNote,
        place.summary,
        place.theologicalNote,
        ...place.scripturalRefs,
        ...place.connectedFigures,
        ...(place.tags ?? []),
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(search)) return false
    }
    return true
  })
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI
}

function compassBearing(from: [number, number], to: [number, number]): string {
  const lon1 = toRad(from[0])
  const lat1 = toRad(from[1])
  const lon2 = toRad(to[0])
  const lat2 = toRad(to[1])
  const dLon = lon2 - lon1
  const y = Math.sin(dLon) * Math.cos(lat2)
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon)
  const brng = (toDeg(Math.atan2(y, x)) + 360) % 360
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const
  const index = Math.round(brng / 45) % 8
  return `${dirs[index]} (${Math.round(brng)}°)`
}

export function haversineKm(from: [number, number], to: [number, number]): number {
  const R = 6371
  const dLat = toRad(to[1] - from[1])
  const dLon = toRad(to[0] - from[0])
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(from[1])) * Math.cos(toRad(to[1])) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export function comparePlaces(firstId: string, secondId: string): ComparisonResult {
  const first = resolvePlace(firstId)
  const second = resolvePlace(secondId)
  if (!first || !second) {
    return { error: 'One or both biblical places could not be found.' }
  }
  const distanceKm = Math.round(haversineKm(first.coords, second.coords))
  const distanceMiles = Math.round(distanceKm * 0.621371)
  const sharedEras: Era[] = first.eras.filter((e) => second.eras.includes(e))
  const sharedRoutes = (first.routeIds ?? []).filter((r) => (second.routeIds ?? []).includes(r))
  const sameCountry =
    first.modernCountry.split('(')[0]!.trim().toLowerCase() ===
    second.modernCountry.split('(')[0]!.trim().toLowerCase()

  return {
    first: {
      id: first.id,
      name: first.name,
      vulgateName: first.vulgateName,
      modernName: first.modernName,
      modernCountry: first.modernCountry,
      certainty: first.certainty,
      region: first.region,
      coords: first.coords,
    },
    second: {
      id: second.id,
      name: second.name,
      vulgateName: second.vulgateName,
      modernName: second.modernName,
      modernCountry: second.modernCountry,
      certainty: second.certainty,
      region: second.region,
      coords: second.coords,
    },
    distanceKm,
    distanceMiles,
    bearing: distanceKm === 0 ? 'Same coordinates' : compassBearing(first.coords, second.coords),
    sameCountry,
    sharedEras,
    sharedRoutes,
  }
}

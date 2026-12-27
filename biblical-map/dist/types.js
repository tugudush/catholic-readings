export const CANVAS_ID = 'holy-agent-biblical-map'
export const STATE_FORMAT = 'holy-agent-biblical-map-state'
export const STATE_VERSION = 1
export const VALID_VIEWS = new Set(['map', 'table', 'routes', 'guide'])
export const VALID_ERAS = new Set([
  'all',
  'primeval-patriarchs',
  'exodus-conquest',
  'monarchy-exile',
  'gospels',
  'apostolic',
])
export const VALID_REGIONS = new Set([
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
export const VALID_CERTAINTIES = new Set([
  'all',
  'verified',
  'probable',
  'traditional',
  'debated',
  'symbolic-textual',
])
export const VALID_TRADITIONS = new Set(['nrsv-ce', 'vulgate'])
export const VALID_PRESETS = new Set([
  'all',
  'holy-land',
  'patriarchs',
  'exodus',
  'exile',
  'paul',
  'apostles',
])

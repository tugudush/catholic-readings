const SVG_NS = 'http://www.w3.org/2000/svg'
const COS_LAT = Math.cos((34.5 * Math.PI) / 180)
const BASE_LON_SCALE = 36 // SVG units per degree of longitude (adjusted by COS_LAT)

let currentPayload = null
let toastTimer = null
let activePresetKey = null
let lastFittedRouteId = null
let routeDisplayScope = 'all' // 'all' | 'biblical' | 'apostolic'

// Current SVG viewBox state in projected coordinates
let viewBox = { x: 0, y: 0, w: 1200, h: 640 }
let dragState = null
let resizeObserver = null

const qs = (id) => document.getElementById(id)

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag)
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null) continue
    if (key === 'className') node.className = value
    else if (key === 'textContent') node.textContent = value
    else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value)
    } else if (key === 'dataset') {
      for (const [dk, dv] of Object.entries(value)) node.dataset[dk] = String(dv)
    } else {
      node.setAttribute(key, String(value))
    }
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child)
  }
  return node
}

function svgEl(tag, attrs = {}, children = []) {
  const node = document.createElementNS(SVG_NS, tag)
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null) continue
    if (key === 'className') node.setAttribute('class', value)
    else if (key === 'textContent') node.textContent = value
    else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value)
    } else {
      node.setAttribute(key, String(value))
    }
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child)
  }
  return node
}

function project(lon, lat) {
  return [lon * BASE_LON_SCALE * COS_LAT, -lat * BASE_LON_SCALE]
}

function boundsToViewBox(bounds) {
  const [x1, y1] = project(bounds.minLon, bounds.maxLat)
  const [x2, y2] = project(bounds.maxLon, bounds.minLat)
  const stage = qs('map-stage')
  const rect = stage ? stage.getBoundingClientRect() : { width: 960, height: 540 }
  const targetAspect = rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 1.75
  let w = x2 - x1
  let h = y2 - y1
  const cx = (x1 + x2) / 2
  const cy = (y1 + y2) / 2
  if (w / h > targetAspect) {
    h = w / targetAspect
  } else {
    w = h * targetAspect
  }
  return { x: cx - w / 2, y: cy - h / 2, w, h }
}

function coordsToPath(coords, close = false) {
  if (!coords.length) return ''
  let d = ''
  for (let i = 0; i < coords.length; i++) {
    const [x, y] = project(coords[i][0], coords[i][1])
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`
  }
  return close ? `${d}Z` : d
}

function announce(message) {
  qs('sr-status').textContent = message
}

function showToast(message) {
  const toast = qs('toast')
  toast.textContent = message
  toast.hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.hidden = true
  }, 2600)
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const msg = data.message || `Request failed (${response.status})`
    showToast(msg)
    throw new Error(msg)
  }
  return data
}

function displayName(place, tradition) {
  return tradition === 'vulgate' && place.vulgateName ? place.vulgateName : place.name
}

function shortModernLabel(modernName) {
  // Keep canvas sublabels crisp & compact while preserving the full string in tooltips/inspector.
  const cleaned = modernName
    .replace(/\s*\([^)]*\)/g, '')
    .split('/')[0]
    .split('&')[0]
    .replace(
      /\b(Archaeological Site|Archaeological Park|National Park|Nature Reserve|Ancient Ruins of)\b/gi,
      '',
    )
    .replace(/\s+/g, ' ')
    .trim()
  if (cleaned.length <= 24) return cleaned
  const cut = cleaned.slice(0, 24)
  const lastSpace = cut.lastIndexOf(' ')
  return (lastSpace > 10 ? cut.slice(0, lastSpace) : cut).replace(/[\s,&-]+$/, '')
}

function formatCoords([lon, lat]) {
  const latStr = `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}`
  const lonStr = `${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? 'E' : 'W'}`
  return `${latStr}, ${lonStr}`
}

const CERTAINTY_COLORS = {
  verified: 'var(--verified)',
  probable: 'var(--probable)',
  traditional: 'var(--traditional)',
  debated: 'var(--debated)',
  'symbolic-textual': 'var(--symbolic)',
}

const CATEGORY_LABELS = {
  city: 'City / Town',
  sanctuary: 'Sanctuary / Shrine',
  mountain: 'Mountain',
  water: 'Body of Water',
  region: 'Region',
}

const BASIS_LABELS = {
  scripture: 'Sacred Scripture',
  'scripture-and-tradition': 'Scripture & Tradition',
  tradition: 'Early Church Tradition',
}

function routeBounds(route, places) {
  const placeById = new Map(places.map((p) => [p.id, p]))
  const coords = route.placeIds.map((id) => placeById.get(id)?.coords).filter(Boolean)
  if (!coords.length) return null
  let minLon = Infinity
  let maxLon = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity
  for (const [lon, lat] of coords) {
    if (lon < minLon) minLon = lon
    if (lon > maxLon) maxLon = lon
    if (lat < minLat) minLat = lat
    if (lat > maxLat) maxLat = lat
  }
  const lonSpan = Math.max(4.5, maxLon - minLon)
  const latSpan = Math.max(3.2, maxLat - minLat)
  const cx = (minLon + maxLon) / 2
  const cy = (minLat + maxLat) / 2
  const padLon = Math.max(2.0, lonSpan * 0.18)
  const padLat = Math.max(1.5, latSpan * 0.22)
  return {
    minLon: cx - lonSpan / 2 - padLon,
    maxLon: cx + lonSpan / 2 + padLon,
    minLat: cy - latSpan / 2 - padLat,
    maxLat: cy + latSpan / 2 + padLat,
  }
}

function fitViewToRoute(route, places) {
  const bounds = routeBounds(route, places)
  if (!bounds) return
  viewBox = boundsToViewBox(bounds)
  lastFittedRouteId = route.id
}

function populateSelectIfEmpty(selectEl, labels) {
  if (selectEl.options.length > 0) return
  for (const [key, label] of Object.entries(labels)) {
    selectEl.appendChild(el('option', { value: key, textContent: label }))
  }
}

function updateControls(payload) {
  const { state, eraLabels, regionLabels, certaintyLabels, presetLabels, places, counts } = payload
  populateSelectIfEmpty(qs('era-select'), eraLabels)
  populateSelectIfEmpty(qs('region-select'), regionLabels)
  populateSelectIfEmpty(qs('certainty-select'), certaintyLabels)

  qs('era-select').value = state.era
  qs('region-select').value = state.region
  qs('certainty-select').value = state.certainty
  qs('tradition-select').value = state.tradition
  const searchInput = qs('search-input')
  if (document.activeElement !== searchInput) {
    searchInput.value = state.search
  }
  qs('toggle-modern').checked = state.showModernLabels
  qs('toggle-routes').checked = state.showRoutes
  qs('toggle-rivers').checked = state.showRivers

  qs('status-stats').textContent =
    `${counts.visible} of ${counts.total} places · ${counts.countries} countries/areas · ${counts.notes} note${counts.notes === 1 ? '' : 's'}`

  // Preset buttons
  const presetBar = qs('preset-bar')
  if (presetBar.childElementCount === 0) {
    for (const [key, label] of Object.entries(presetLabels)) {
      presetBar.appendChild(
        el('button', {
          type: 'button',
          className: 'preset-btn',
          dataset: { preset: key },
          textContent: label,
          onClick: () => {
            lastFittedRouteId = null
            activePresetKey = null
            updateView({ preset: key })
          },
        }),
      )
    }
  }
  for (const btn of presetBar.querySelectorAll('.preset-btn')) {
    btn.classList.toggle('active', btn.dataset.preset === state.preset)
  }

  // Compare selects
  const firstSel = qs('compare-first')
  const secondSel = qs('compare-second')
  if (firstSel.options.length === 0) {
    const sorted = [...places].sort((a, b) => a.name.localeCompare(b.name))
    for (const p of sorted) {
      firstSel.appendChild(el('option', { value: p.id, textContent: p.name }))
      secondSel.appendChild(el('option', { value: p.id, textContent: p.name }))
    }
  }
  firstSel.value = state.comparePair[0]
  secondSel.value = state.comparePair[1]

  // Tabs
  for (const tab of document.querySelectorAll(".view-tabs [role='tab']")) {
    const active = tab.dataset.view === state.viewMode
    tab.setAttribute('aria-selected', String(active))
  }
  for (const section of document.querySelectorAll('.view-section')) {
    section.hidden = section.id !== `view-${state.viewMode}`
  }
}

function getZoomFactor() {
  if (!currentPayload) return 1
  const full = boundsToViewBox(currentPayload.geography.bounds)
  return full.w / viewBox.w
}

function updateScaleBar() {
  const stage = qs('map-stage')
  const line = qs('scale-line')
  const label = qs('scale-label')
  if (!stage || !line || !label) return
  const rect = stage.getBoundingClientRect()
  if (rect.width <= 0) return

  // Compute km per SVG pixel at mid latitude (34.5 deg N)
  const unitsPerPx = viewBox.w / rect.width
  const lonDegPerUnit = 1 / (BASE_LON_SCALE * COS_LAT)
  const kmPerDegLonAt34 = 111.32 * COS_LAT
  const kmPerPx = unitsPerPx * lonDegPerUnit * kmPerDegLonAt34

  const candidatesKm = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000]
  let chosen = 500
  for (const c of candidatesKm) {
    const px = c / kmPerPx
    if (px >= 48 && px <= 135) {
      chosen = c
      break
    }
  }
  const widthPx = Math.max(36, Math.min(150, chosen / kmPerPx))
  const miles = Math.round(chosen * 0.621371)
  line.style.width = `${widthPx.toFixed(0)}px`
  label.textContent = `${chosen} km · ${miles} mi`
}

function applyViewBoxToSvg() {
  const svg = qs('map-svg')
  svg.setAttribute(
    'viewBox',
    `${viewBox.x.toFixed(2)} ${viewBox.y.toFixed(2)} ${viewBox.w.toFixed(2)} ${viewBox.h.toFixed(2)}`,
  )
  updateScaleBar()
}

function placePinShape(place, cx, cy, r, fill, stroke, strokeDash) {
  const baseAttrs = {
    fill,
    stroke,
    'stroke-width': r * 0.32,
    'stroke-dasharray': strokeDash || null,
  }
  if (place.category === 'mountain') {
    const pts = `${cx},${cy - r * 1.25} ${cx + r * 1.2},${cy + r * 0.9} ${cx - r * 1.2},${cy + r * 0.9}`
    return svgEl('polygon', { points: pts, ...baseAttrs })
  }
  if (place.category === 'sanctuary') {
    const pts = `${cx},${cy - r * 1.25} ${cx + r * 1.25},${cy} ${cx},${cy + r * 1.25} ${cx - r * 1.25},${cy}`
    return svgEl('polygon', { points: pts, ...baseAttrs })
  }
  if (place.category === 'water') {
    return svgEl('rect', {
      x: cx - r * 0.95,
      y: cy - r * 0.95,
      width: r * 1.9,
      height: r * 1.9,
      rx: r * 0.35,
      ...baseAttrs,
    })
  }
  return svgEl('circle', { cx, cy, r, ...baseAttrs })
}

function renderMap(payload) {
  const { geography, places, routes, filteredIds, state } = payload
  const svg = qs('map-svg')
  svg.replaceChildren()

  const zoom = getZoomFactor()
  const unitPerPx = (() => {
    const rect = qs('map-stage').getBoundingClientRect()
    return rect.width > 0 ? viewBox.w / rect.width : 1
  })()

  // Compute viewBox-scaled font sizes so text stays crisp at every zoom!
  const px = (n) => n * unitPerPx

  // 1. Graticule lines every 5 deg (or 1 deg when zoomed into Holy Land)
  const gratLayer = svgEl('g', { className: 'layer-graticule' })
  const step = zoom >= 4.5 ? 1 : 5
  const minLon = Math.floor(geography.bounds.minLon / step) * step
  const maxLon = Math.ceil(geography.bounds.maxLon / step) * step
  const minLat = Math.floor(geography.bounds.minLat / step) * step
  const maxLat = Math.ceil(geography.bounds.maxLat / step) * step

  for (let lon = minLon; lon <= maxLon; lon += step) {
    const [x1, y1] = project(lon, minLat - 2)
    const [x2, y2] = project(lon, maxLat + 2)
    gratLayer.appendChild(
      svgEl('line', { x1, y1, x2, y2, className: 'graticule-line', 'stroke-width': 0.8 }),
    )
  }
  for (let lat = minLat; lat <= maxLat; lat += step) {
    const [x1, y1] = project(minLon - 2, lat)
    const [x2, y2] = project(maxLon + 2, lat)
    gratLayer.appendChild(
      svgEl('line', { x1, y1, x2, y2, className: 'graticule-line', 'stroke-width': 0.8 }),
    )
  }
  svg.appendChild(gratLayer)

  // 2. Landmasses
  const landLayer = svgEl('g', { className: 'layer-land' })
  for (const land of geography.landmasses) {
    landLayer.appendChild(
      svgEl('path', {
        d: coordsToPath(land.coords, true),
        className: 'landmass',
        'stroke-width': 1.15,
      }),
    )
  }
  svg.appendChild(landLayer)

  // 3. Inland water bodies (Black Sea, Caspian Sea, Sea of Galilee, Dead Sea)
  const waterLayer = svgEl('g', { className: 'layer-water' })
  for (const wb of geography.waterBodies) {
    waterLayer.appendChild(
      svgEl('path', {
        d: coordsToPath(wb.coords, true),
        className: 'water-body',
        'stroke-width': 1.0,
      }),
    )
  }
  svg.appendChild(waterLayer)

  // 4. Rivers
  if (state.showRivers) {
    const riverLayer = svgEl('g', { className: 'layer-rivers' })
    for (const r of geography.rivers) {
      riverLayer.appendChild(
        svgEl('path', {
          d: coordsToPath(r.coords, false),
          className: 'river-line',
          'stroke-width': r.id === 'jordan' ? 1.5 : 1.9,
          opacity: r.id === 'jordan' ? 0.9 : 0.78,
        }),
      )
    }
    svg.appendChild(riverLayer)
  }

  // 5. Region labels (fade when zoomed very close into Holy Land)
  if (zoom < 5.5) {
    const regionLayer = svgEl('g', { className: 'layer-regions' })
    for (const lbl of geography.regionLabels) {
      const [x, y] = project(lbl.coords[0], lbl.coords[1])
      const fSize = lbl.size === 'lg' ? px(13) : lbl.size === 'md' ? px(10.5) : px(9)
      regionLayer.appendChild(
        svgEl('text', {
          x,
          y,
          className: 'region-label',
          'font-size': fSize.toFixed(2),
          textContent: lbl.name.toUpperCase(),
        }),
      )
      if (lbl.modernHint && state.showModernLabels) {
        regionLayer.appendChild(
          svgEl('text', {
            x,
            y: y + fSize * 1.15,
            className: 'region-hint',
            'font-size': (fSize * 0.76).toFixed(2),
            textContent: `(${lbl.modernHint})`,
          }),
        )
      }
    }
    svg.appendChild(regionLayer)
  }

  // 6. Journey routes
  const placeById = new Map(places.map((p) => [p.id, p]))
  const focusedRoute = state.activeRouteId
    ? routes.find((r) => r.id === state.activeRouteId) || null
    : null
  if (state.showRoutes) {
    const routeLayer = svgEl('g', { className: 'layer-routes' })
    for (const route of routes) {
      const isFocused = state.activeRouteId === route.id
      if (state.activeRouteId && !isFocused) continue
      if (!state.activeRouteId) {
        if (routeDisplayScope === 'biblical' && route.group !== 'biblical') continue
        if (routeDisplayScope === 'apostolic' && route.group !== 'apostolic') continue
      }
      const coords = route.placeIds.map((id) => placeById.get(id)?.coords).filter(Boolean)
      if (coords.length < 2) continue
      const d = coordsToPath(coords, false)
      const dash = isFocused
        ? route.basis === 'scripture'
          ? null
          : route.basis === 'scripture-and-tradition'
            ? '10 4'
            : '6 5'
        : route.basis === 'tradition'
          ? '2.5 5'
          : '4 5'
      const unfocusedOpacity =
        routeDisplayScope === 'apostolic'
          ? 0.52
          : route.group === 'biblical' || route.id === 'paul-journeys'
            ? 0.56
            : 0.28
      if (isFocused) {
        routeLayer.appendChild(
          svgEl('path', {
            d,
            className: 'route-path-halo',
            'stroke-width': 5.2,
          }),
        )
      }
      routeLayer.appendChild(
        svgEl('path', {
          d,
          className: 'route-path',
          stroke: route.color,
          'stroke-width': isFocused ? 3.0 : route.basis === 'tradition' ? 1.35 : 1.75,
          'stroke-dasharray': dash,
          opacity: isFocused ? 0.96 : unfocusedOpacity,
        }),
      )
    }
    svg.appendChild(routeLayer)
  }

  // 7. Comparison line between compared places
  const cmpFirst = placeById.get(state.comparePair[0])
  const cmpSecond = placeById.get(state.comparePair[1])
  if (cmpFirst && cmpSecond && cmpFirst.id !== cmpSecond.id) {
    const [x1, y1] = project(cmpFirst.coords[0], cmpFirst.coords[1])
    const [x2, y2] = project(cmpSecond.coords[0], cmpSecond.coords[1])
    svg.appendChild(
      svgEl('line', {
        x1,
        y1,
        x2,
        y2,
        className: 'compare-line',
      }),
    )
  }

  // 8. Place pins + collision-aware labels
  const visibleSet = new Set(filteredIds)
  const activeRoutePlaceSet = (() => {
    if (!state.activeRouteId) return null
    const r = routes.find((x) => x.id === state.activeRouteId)
    return r ? new Set(r.placeIds) : null
  })()

  // Sort so selected & major places draw on top and get label priority
  const priorityPlaces = [...places].sort((a, b) => {
    const score = (p) => {
      if (p.id === state.selectedPlaceId) return 100
      if (activeRoutePlaceSet?.has(p.id)) return 60
      if (
        [
          'jerusalem',
          'rome',
          'babylon',
          'ephesus',
          'athens',
          'antioch-syria',
          'alexandria',
          'ur',
          'nineveh',
          'mount-sinai',
          'nazareth',
          'bethlehem',
          'capernaum',
          'damascus',
          'santiago-compostela',
          'zaragoza',
          'patras',
          'byzantium',
          'scythia-cherson',
          'hierapolis',
          'edessa',
          'artaxata-armenia',
          'st-thaddeus-armenia',
          'colchis-georgia',
          'aksum-ethiopia',
          'kodungallur-india',
          'mylapore-india',
          'susa',
        ].includes(p.id)
      )
        return 40
      if (visibleSet.has(p.id)) return 20
      return 0
    }
    return score(a) - score(b)
  })

  const pinLayer = svgEl('g', { className: 'layer-pins' })
  const labelLayer = svgEl('g', { className: 'layer-labels' })
  const placedBoxes = []

  const tooltip = qs('map-tooltip')

  // Priority descending for collision boxes (only label pins inside the current viewBox)
  const labelOrder = [...priorityPlaces].reverse()
  const shouldLabel = new Set()
  const labelAlign = new Map()
  const vbPad = px(10)
  for (const p of labelOrder) {
    if (!visibleSet.has(p.id)) continue
    if (activeRoutePlaceSet && !activeRoutePlaceSet.has(p.id) && p.id !== state.selectedPlaceId)
      continue
    const [cx, cy] = project(p.coords[0], p.coords[1])
    if (
      cx < viewBox.x + vbPad ||
      cx > viewBox.x + viewBox.w - vbPad ||
      cy < viewBox.y + vbPad ||
      cy > viewBox.y + viewBox.h - vbPad
    ) {
      continue
    }
    const alignLeft = p.coords[0] > 42.5
    const labelText = displayName(p, state.tradition)
    const modernText = state.showModernLabels ? shortModernLabel(p.modernName) : ''
    const charW = px(5.6)
    const w = Math.max(labelText.length * charW, modernText.length * charW * 0.8) + px(14)
    const h = modernText ? px(24) : px(14)
    const box = alignLeft
      ? {
          x1: cx - px(7) - w,
          y1: cy - h / 2,
          x2: cx - px(7),
          y2: cy + h / 2,
        }
      : {
          x1: cx + px(7),
          y1: cy - h / 2,
          x2: cx + px(7) + w,
          y2: cy + h / 2,
        }
    const isAlways = p.id === state.selectedPlaceId
    const collides = placedBoxes.some(
      (b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2),
    )
    if (isAlways || !collides) {
      shouldLabel.add(p.id)
      labelAlign.set(p.id, alignLeft ? 'end' : 'start')
      placedBoxes.push(box)
    }
  }

  for (const place of priorityPlaces) {
    const isVisible = visibleSet.has(place.id)
    const inRoute = !activeRoutePlaceSet || activeRoutePlaceSet.has(place.id)
    const isSelected = place.id === state.selectedPlaceId
    const isCompared = place.id === state.comparePair[0] || place.id === state.comparePair[1]

    const [cx, cy] = project(place.coords[0], place.coords[1])
    const r = isSelected ? px(7.2) : isCompared ? px(5.8) : px(4.9)
    const fill = CERTAINTY_COLORS[place.certainty] || 'var(--accent)'
    const strokeDash =
      place.certainty === 'debated' || place.certainty === 'symbolic-textual' ? '2 1.5' : null

    const g = svgEl('g', {
      className: `pin-group${!isVisible || !inRoute ? ' dimmed' : ''}`,
      tabindex: isVisible ? '0' : '-1',
      role: 'button',
      'aria-label': `${displayName(place, state.tradition)} — modern: ${place.modernName}, ${place.modernCountry}`,
    })

    if (isSelected || isCompared) {
      g.appendChild(
        svgEl('circle', {
          cx,
          cy,
          r: r * 1.85,
          fill: isSelected ? 'var(--accent-bg)' : 'none',
          stroke: isSelected ? 'var(--accent)' : fill,
          'stroke-width': px(1.8),
          opacity: isSelected ? 0.85 : 0.7,
          className: 'pin-halo',
        }),
      )
    } else {
      g.appendChild(
        svgEl('circle', {
          cx,
          cy,
          r: r * 1.6,
          fill: 'transparent',
          className: 'pin-halo',
        }),
      )
    }

    g.appendChild(placePinShape(place, cx, cy, r, fill, 'var(--surface)', strokeDash))

    const selectThis = (ev) => {
      ev.stopPropagation()
      updateView({ selectedPlaceId: place.id })
    }
    g.addEventListener('click', selectThis)
    g.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault()
        selectThis(ev)
      }
    })
    g.addEventListener('pointerenter', (ev) => {
      tooltip.replaceChildren(
        el('strong', { textContent: displayName(place, state.tradition) }),
        el('div', { className: 'tt-modern', textContent: `Modern: ${place.modernName}` }),
        el('div', { className: 'tt-country', textContent: place.modernCountry }),
      )
      tooltip.hidden = false
      positionTooltip(ev)
    })
    g.addEventListener('pointermove', positionTooltip)
    g.addEventListener('pointerleave', () => {
      tooltip.hidden = true
    })

    pinLayer.appendChild(g)

    if (shouldLabel.has(place.id)) {
      const anchor = labelAlign.get(place.id) || 'start'
      const lx = anchor === 'end' ? cx - r - px(4) : cx + r + px(4)
      const labelText = displayName(place, state.tradition)
      labelLayer.appendChild(
        svgEl('text', {
          x: lx,
          y: cy + px(1),
          className: 'pin-label',
          'text-anchor': anchor,
          'font-size': (isSelected ? px(11.5) : px(10)).toFixed(2),
          'stroke-width': px(2.6).toFixed(2),
          textContent: labelText,
        }),
      )
      if (state.showModernLabels) {
        labelLayer.appendChild(
          svgEl('text', {
            x: lx,
            y: cy + px(11),
            className: 'pin-modern-label',
            'text-anchor': anchor,
            'font-size': px(8.2).toFixed(2),
            'stroke-width': px(2.0).toFixed(2),
            textContent: shortModernLabel(place.modernName),
          }),
        )
      }
    }
  }

  svg.appendChild(pinLayer)
  svg.appendChild(labelLayer)

  // 8b. Numbered waypoint sequence badges when a single route is focused
  if (focusedRoute && state.showRoutes) {
    const stepLayer = svgEl('g', { className: 'layer-route-steps', 'pointer-events': 'none' })
    const visitOrder = new Map()
    focusedRoute.placeIds.forEach((id, idx) => {
      const list = visitOrder.get(id) || []
      list.push(idx + 1)
      visitOrder.set(id, list)
    })
    for (const [pid, steps] of visitOrder.entries()) {
      const p = placeById.get(pid)
      if (!p) continue
      const [cx, cy] = project(p.coords[0], p.coords[1])
      const text = steps.length === 1 ? String(steps[0]) : steps.join('/')
      const sx = cx
      const sy = cy - px(12.5)
      const sr = text.length > 2 ? px(8.2) : px(6.8)
      stepLayer.appendChild(
        svgEl('circle', {
          cx: sx,
          cy: sy,
          r: sr,
          className: 'waypoint-step-circle',
          stroke: focusedRoute.color,
        }),
      )
      stepLayer.appendChild(
        svgEl('text', {
          x: sx,
          y: sy + px(0.3),
          className: 'waypoint-step-text',
          'font-size': px(text.length > 2 ? 6.6 : 7.6).toFixed(2),
          textContent: text,
        }),
      )
    }
    svg.appendChild(stepLayer)
  }

  // 9. Simple compass rose in top-left corner (in SVG viewBox space)
  const crX = viewBox.x + px(30)
  const crY = viewBox.y + px(32)
  const crR = px(13)
  const compass = svgEl('g', { opacity: 0.72, 'pointer-events': 'none' }, [
    svgEl('circle', {
      cx: crX,
      cy: crY,
      r: crR,
      fill: 'var(--surface)',
      stroke: 'var(--land-stroke)',
      'stroke-width': px(1),
    }),
    svgEl('polygon', {
      points: `${crX},${crY - crR * 0.8} ${crX + crR * 0.25},${crY} ${crX - crR * 0.25},${crY}`,
      fill: 'var(--accent)',
    }),
    svgEl('polygon', {
      points: `${crX},${crY + crR * 0.8} ${crX + crR * 0.25},${crY} ${crX - crR * 0.25},${crY}`,
      fill: 'var(--land-stroke)',
    }),
    svgEl('text', {
      x: crX,
      y: crY - crR - px(3),
      fill: 'var(--text)',
      'font-size': px(8.5).toFixed(2),
      'font-weight': '700',
      'text-anchor': 'middle',
      textContent: 'N',
    }),
  ])
  svg.appendChild(compass)

  applyViewBoxToSvg()

  // Route strip beneath canvas (grouped into Biblical & Apostles rows)
  const biblicalRoutes = routes.filter((r) => r.group === 'biblical')
  const apostolicRoutes = routes.filter((r) => r.group === 'apostolic')
  const makeRoutePill = (route) =>
    el(
      'button',
      {
        type: 'button',
        className: `route-pill${state.activeRouteId === route.id ? ' active' : ''}`,
        title: `${route.name} (${BASIS_LABELS[route.basis] || route.basis})`,
        onClick: () => {
          const turningOff = state.activeRouteId === route.id
          if (!turningOff) {
            fitViewToRoute(route, places)
            updateView({ activeRouteId: route.id, showRoutes: true })
          } else {
            lastFittedRouteId = null
            updateView({ activeRouteId: null })
          }
        },
      },
      [
        el('span', { className: `route-dot route-color-${route.id}` }),
        route.shortName || route.name,
      ],
    )

  const strip = qs('route-strip')
  strip.replaceChildren(
    el('div', { className: 'route-strip-row' }, [
      el('span', { className: 'route-strip-label', textContent: 'Biblical:' }),
      el('button', {
        type: 'button',
        className: `route-pill${state.activeRouteId === null && routeDisplayScope === 'all' ? ' active' : ''}`,
        textContent: 'All (17)',
        onClick: () => {
          routeDisplayScope = 'all'
          lastFittedRouteId = null
          updateView({ activeRouteId: null, showRoutes: true })
        },
      }),
      el('button', {
        type: 'button',
        className: `route-pill${state.activeRouteId === null && routeDisplayScope === 'biblical' ? ' active' : ''}`,
        textContent: 'Core (4)',
        onClick: () => {
          routeDisplayScope = 'biblical'
          lastFittedRouteId = null
          updateView({ activeRouteId: null, showRoutes: true })
        },
      }),
      ...biblicalRoutes.map(makeRoutePill),
    ]),
    el('div', { className: 'route-strip-row' }, [
      el('span', {
        className: 'route-strip-label',
        textContent: `Apostles (${apostolicRoutes.length}):`,
      }),
      el('button', {
        type: 'button',
        className: `route-pill route-pill-subtle${state.activeRouteId === null && routeDisplayScope === 'apostolic' ? ' active' : ''}`,
        textContent: 'All Apostles',
        onClick: () => {
          routeDisplayScope = 'apostolic'
          lastFittedRouteId = null
          activePresetKey = null
          updateView({ activeRouteId: null, showRoutes: true, preset: 'apostles' })
        },
      }),
      ...apostolicRoutes.map(makeRoutePill),
    ]),
  )
}

function positionTooltip(ev) {
  const stage = qs('map-stage')
  const tooltip = qs('map-tooltip')
  const rect = stage.getBoundingClientRect()
  const left = Math.min(rect.width - 250, Math.max(8, ev.clientX - rect.left + 12))
  const top = Math.min(rect.height - 84, Math.max(8, ev.clientY - rect.top + 12))
  tooltip.style.left = `${left}px`
  tooltip.style.top = `${top}px`
}

function renderTable(payload) {
  const { places, filteredIds, state, certaintyLabels } = payload
  const visibleSet = new Set(filteredIds)
  const notesCount = new Map()
  for (const n of state.notes) {
    notesCount.set(n.placeId, (notesCount.get(n.placeId) ?? 0) + 1)
  }

  const tbody = qs('table-body')
  tbody.replaceChildren()
  const rows = places.filter((p) => visibleSet.has(p.id))
  for (const p of rows) {
    tbody.appendChild(
      el(
        'tr',
        {
          className: p.id === state.selectedPlaceId ? 'selected' : '',
          onClick: () => updateView({ selectedPlaceId: p.id }),
        },
        [
          el('td', {}, [
            el('strong', { textContent: displayName(p, state.tradition) }),
            el('div', {
              className: 'muted-sub',
              textContent: p.originalName,
            }),
          ]),
          el('td', { textContent: p.modernName }),
          el('td', { textContent: p.modernCountry }),
          el('td', {}, [
            el('span', {
              className: `badge ${p.certainty}`,
              textContent: certaintyLabels[p.certainty] || p.certainty,
            }),
          ]),
          el('td', { textContent: CATEGORY_LABELS[p.category] || p.category }),
          el('td', { textContent: p.scripturalRefs.slice(0, 3).join('; ') }),
          el('td', { textContent: String(notesCount.get(p.id) ?? 0) }),
        ],
      ),
    )
  }
}

function renderRoutesView(payload) {
  const { routes, places, state } = payload
  const placeById = new Map(places.map((p) => [p.id, p]))
  const container = qs('routes-container')
  container.replaceChildren()

  const buildRouteCard = (route) => {
    const chain = []
    route.placeIds.forEach((id, idx) => {
      const p = placeById.get(id)
      if (!p) return
      if (idx > 0) chain.push(el('span', { className: 'waypoint-arrow', textContent: '→' }))
      chain.push(
        el('button', {
          type: 'button',
          className: 'waypoint-btn',
          textContent: `${displayName(p, state.tradition)} (${shortModernLabel(p.modernName)})`,
          onClick: () => {
            fitViewToRoute(route, places)
            updateView({
              viewMode: 'map',
              activeRouteId: route.id,
              showRoutes: true,
              selectedPlaceId: p.id,
            })
          },
        }),
      )
    })

    return el('article', { className: 'route-card' }, [
      el('div', { className: 'route-card-badges' }, [
        el('span', {
          className: `badge basis-${route.basis}`,
          textContent: BASIS_LABELS[route.basis] || route.basis,
        }),
      ]),
      el('h2', {}, [
        el('span', {
          className: `route-dot route-dot-lg route-color-${route.id}`,
        }),
        route.name,
      ]),
      el('p', {
        className: 'route-period',
        textContent: `${route.period} · ${route.scripturalRef}`,
      }),
      el('p', { textContent: route.description }),
      el('div', { className: 'waypoint-chain' }, chain),
      el('p', { className: 'route-note-text', textContent: route.note }),
      el('div', { className: 'route-actions' }, [
        el('button', {
          type: 'button',
          className: 'btn-primary',
          textContent: 'Show on Map Canvas',
          onClick: () => {
            fitViewToRoute(route, places)
            updateView({
              viewMode: 'map',
              activeRouteId: route.id,
              showRoutes: true,
              selectedPlaceId: route.placeIds[0],
            })
          },
        }),
      ]),
    ])
  }

  const biblicalRoutes = routes.filter((r) => r.group === 'biblical')
  const apostolicRoutes = routes.filter((r) => r.group === 'apostolic')

  container.appendChild(
    el('h2', {
      className: 'routes-section-heading',
      textContent: `Core Biblical & Gospel Journeys (${biblicalRoutes.length})`,
    }),
  )
  container.appendChild(el('div', { className: 'routes-grid' }, biblicalRoutes.map(buildRouteCard)))

  container.appendChild(
    el('h2', {
      className: 'routes-section-heading',
      textContent: `Journeys of All the Apostles — The Twelve & St. Paul (${apostolicRoutes.length})`,
    }),
  )
  container.appendChild(
    el('p', {
      className: 'routes-section-sub',
      textContent:
        'Color-coded badges distinguish Sacred Scripture (Acts & Epistles) from early Church tradition (Eusebius, Hippolytus, Isidore, Roman Martyrology). Traditional destinations vary across ancient witnesses and are noted on each card.',
    }),
  )
  container.appendChild(
    el('div', { className: 'routes-grid' }, apostolicRoutes.map(buildRouteCard)),
  )
}

function renderGuide(payload) {
  const { guideEntries, metadata } = payload
  const container = qs('guide-container')
  container.replaceChildren()
  for (const entry of guideEntries) {
    container.appendChild(
      el('article', { className: 'guide-card' }, [
        el('h2', { textContent: entry.title }),
        el('p', { className: 'guide-authority', textContent: entry.authority }),
        el('p', { textContent: entry.body }),
      ]),
    )
  }
  const sources = qs('sources-list')
  sources.replaceChildren(...metadata.sources.map((s) => el('li', { textContent: s })))
}

function renderInspector(payload) {
  const { selectedPlace, state, certaintyLabels, routes } = payload
  const body = qs('inspector-content')
  body.replaceChildren()

  if (!selectedPlace) {
    body.appendChild(
      el('p', {
        className: 'inspector-empty',
        textContent:
          'Select any biblical place on the map or table to view its modern identification and notes.',
      }),
    )
    return
  }

  const p = selectedPlace
  const placeNotes = state.notes.filter((n) => n.placeId === p.id)

  body.appendChild(el('h2', { textContent: displayName(p, state.tradition) }))
  body.appendChild(
    el('p', {
      className: 'inspector-alt-names',
      textContent: `Vulgate: ${p.vulgateName} · ${p.originalName}`,
    }),
  )
  body.appendChild(
    el('div', { className: 'badge-row' }, [
      el('span', {
        className: `badge ${p.certainty}`,
        textContent: certaintyLabels[p.certainty] || p.certainty,
      }),
      el('span', {
        className: 'badge neutral',
        textContent: CATEGORY_LABELS[p.category] || p.category,
      }),
    ]),
  )

  // Highlighted Modern Name & Identification Note Card
  body.appendChild(
    el('section', { className: 'modern-card', 'aria-label': 'Modern name and identification' }, [
      el('div', { className: 'modern-card-label', textContent: 'Modern Name & Identification' }),
      el('div', { className: 'modern-card-name', textContent: p.modernName }),
      el('div', { className: 'modern-card-country', textContent: p.modernCountry }),
      el('p', { className: 'modern-card-note', textContent: p.modernNote }),
      el('div', { className: 'modern-coords', textContent: `WGS84: ${formatCoords(p.coords)}` }),
    ]),
  )

  body.appendChild(
    el('div', { className: 'inspector-section' }, [
      el('h3', { textContent: 'Summary' }),
      el('p', { textContent: p.summary }),
    ]),
  )

  body.appendChild(
    el('div', { className: 'inspector-section' }, [
      el('h3', { textContent: 'Catholic & Historical Note' }),
      el('p', { textContent: p.theologicalNote }),
    ]),
  )

  body.appendChild(
    el('div', { className: 'inspector-section' }, [
      el('h3', { textContent: 'Scripture References' }),
      el(
        'div',
        { className: 'chip-list' },
        p.scripturalRefs.map((ref) => el('span', { className: 'chip', textContent: ref })),
      ),
    ]),
  )

  if (p.connectedFigures.length > 0) {
    body.appendChild(
      el('div', { className: 'inspector-section' }, [
        el('h3', { textContent: 'Connected Figures' }),
        el(
          'div',
          { className: 'chip-list' },
          p.connectedFigures.map((fig) => el('span', { className: 'chip', textContent: fig })),
        ),
      ]),
    )
  }

  if (p.routeIds && p.routeIds.length > 0) {
    const matchedRoutes = p.routeIds.map((rid) => routes.find((r) => r.id === rid)).filter(Boolean)
    body.appendChild(
      el('div', { className: 'inspector-section' }, [
        el('h3', { textContent: 'Featured Journeys' }),
        el(
          'div',
          { className: 'chip-list' },
          matchedRoutes.map((r) =>
            el('button', {
              type: 'button',
              className: 'route-pill',
              textContent: r.shortName
                ? `${r.shortName} (${r.group === 'apostolic' ? 'Apostle' : 'Biblical'})`
                : r.name,
              onClick: () => {
                fitViewToRoute(r, payload.places)
                updateView({ viewMode: 'map', activeRouteId: r.id, showRoutes: true })
              },
            }),
          ),
        ),
      ]),
    )
  }

  // Quick actions to focus on map or send to compare
  body.appendChild(
    el('div', { className: 'inspector-actions' }, [
      el('button', {
        type: 'button',
        className: 'btn-secondary',
        textContent: 'Center on Map',
        onClick: () => {
          centerOnPlace(p)
          if (state.viewMode !== 'map') updateView({ viewMode: 'map' })
        },
      }),
      el('button', {
        type: 'button',
        className: 'btn-secondary',
        textContent: 'Compare From Here',
        onClick: () => updateCompare(p.id, state.comparePair[1]),
      }),
      el('button', {
        type: 'button',
        className: 'btn-secondary',
        textContent: 'Compare To Here',
        onClick: () => updateCompare(state.comparePair[0], p.id),
      }),
    ]),
  )

  // Persistent study notes section
  const noteInput = el('textarea', {
    id: 'note-input',
    maxlength: '1000',
    placeholder: `Add a study note for ${p.name} (e.g., modern travel note, verse insight)…`,
    'aria-label': `Add study note for ${p.name}`,
  })
  const noteForm = el(
    'form',
    {
      className: 'note-form',
      onSubmit: async (ev) => {
        ev.preventDefault()
        const text = noteInput.value.trim()
        if (!text) return
        const next = await api('/api/notes', {
          method: 'POST',
          body: JSON.stringify({ placeId: p.id, text }),
        })
        render(next)
        showToast('Study note saved.')
      },
    },
    [
      noteInput,
      el('button', { type: 'submit', className: 'btn-primary', textContent: 'Save Note' }),
    ],
  )

  const noteItems = placeNotes.map((n) =>
    el('div', { className: 'note-item' }, [
      el('div', { textContent: n.text }),
      el('div', { className: 'note-meta' }, [
        el('span', { textContent: new Date(n.createdAt).toLocaleDateString() }),
        el('button', {
          type: 'button',
          className: 'btn-danger-link',
          textContent: 'Delete',
          onClick: async () => {
            const next = await api(`/api/notes/${encodeURIComponent(n.id)}`, {
              method: 'DELETE',
            })
            render(next)
            showToast('Study note removed.')
          },
        }),
      ]),
    ]),
  )

  body.appendChild(
    el('div', { className: 'inspector-section' }, [
      el('h3', { textContent: `Personal Study Notes (${placeNotes.length})` }),
      noteForm,
      el('div', { className: 'note-list' }, noteItems),
    ]),
  )
}

function renderComparison(payload) {
  const { comparison, state } = payload
  const box = qs('compare-result')
  box.replaceChildren()
  if (!comparison) {
    box.textContent = 'Choose two places to measure distance and compare modern names.'
    return
  }
  box.appendChild(
    el('div', {
      className: 'compare-distance',
      textContent: `${comparison.distanceKm.toLocaleString()} km (${comparison.distanceMiles.toLocaleString()} mi)`,
    }),
  )
  box.appendChild(
    el('div', {
      className: 'compare-meta',
      textContent: `Straight-line bearing: ${comparison.bearing}${comparison.sameCountry ? ' · Same modern country/area' : ''}`,
    }),
  )
  box.appendChild(
    el('div', { className: 'compare-grid' }, [
      el('div', {}, [
        el('strong', { textContent: displayName(comparison.first, state.tradition) }),
        el('div', { textContent: comparison.first.modernName }),
        el('div', { className: 'compare-country', textContent: comparison.first.modernCountry }),
      ]),
      el('div', {}, [
        el('strong', { textContent: displayName(comparison.second, state.tradition) }),
        el('div', { textContent: comparison.second.modernName }),
        el('div', { className: 'compare-country', textContent: comparison.second.modernCountry }),
      ]),
    ]),
  )
}

function centerOnPlace(place) {
  const [cx, cy] = project(place.coords[0], place.coords[1])
  viewBox.x = cx - viewBox.w / 2
  viewBox.y = cy - viewBox.h / 2
  if (currentPayload) renderMap(currentPayload)
}

function render(payload) {
  const presetChanged = activePresetKey !== payload.state.preset
  currentPayload = payload
  if (
    presetChanged &&
    !(payload.state.activeRouteId && lastFittedRouteId === payload.state.activeRouteId)
  ) {
    activePresetKey = payload.state.preset
    const bounds = payload.presetBounds[payload.state.preset] || payload.geography.bounds
    viewBox = boundsToViewBox(bounds)
  } else if (presetChanged) {
    activePresetKey = payload.state.preset
  } else if (
    payload.state.activeRouteId &&
    lastFittedRouteId !== payload.state.activeRouteId &&
    !dragState
  ) {
    const activeRoute = payload.routes.find((r) => r.id === payload.state.activeRouteId)
    if (activeRoute) fitViewToRoute(activeRoute, payload.places)
  }
  updateControls(payload)
  renderInspector(payload)
  renderComparison(payload)
  if (payload.state.viewMode === 'map') renderMap(payload)
  else if (payload.state.viewMode === 'table') renderTable(payload)
  else if (payload.state.viewMode === 'routes') renderRoutesView(payload)
  else if (payload.state.viewMode === 'guide') renderGuide(payload)
}

async function updateView(patch) {
  const next = await api('/api/view', {
    method: 'POST',
    body: JSON.stringify(patch),
  })
  render(next)
  if (patch.selectedPlaceId && next.selectedPlace) {
    announce(`Selected ${next.selectedPlace.name}, modern ${next.selectedPlace.modernName}`)
  }
}

async function updateCompare(firstPlaceId, secondPlaceId) {
  const next = await api('/api/compare', {
    method: 'POST',
    body: JSON.stringify({ firstPlaceId, secondPlaceId }),
  })
  render(next)
}

function zoomAround(factor, clientX, clientY) {
  const stage = qs('map-stage')
  const rect = stage.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0 || !currentPayload) return
  const fx = clientX !== undefined ? (clientX - rect.left) / rect.width : 0.5
  const fy = clientY !== undefined ? (clientY - rect.top) / rect.height : 0.5

  const full = boundsToViewBox(currentPayload.geography.bounds)
  const minW = full.w / 24
  const maxW = full.w * 1.15
  const newW = Math.min(maxW, Math.max(minW, viewBox.w * factor))
  const newH = (newW / viewBox.w) * viewBox.h

  const worldX = viewBox.x + viewBox.w * fx
  const worldY = viewBox.y + viewBox.h * fy
  viewBox.w = newW
  viewBox.h = newH
  viewBox.x = worldX - newW * fx
  viewBox.y = worldY - newH * fy
  renderMap(currentPayload)
}

function setupMapInteractions() {
  const svg = qs('map-svg')

  svg.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0 || ev.target.closest('.pin-group')) return
    dragState = {
      pointerId: ev.pointerId,
      startX: ev.clientX,
      startY: ev.clientY,
      startVB: { ...viewBox },
    }
    svg.classList.add('dragging')
    svg.setPointerCapture(ev.pointerId)
  })

  svg.addEventListener('pointermove', (ev) => {
    if (!dragState || ev.pointerId !== dragState.pointerId) return
    const rect = svg.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const dx = ((ev.clientX - dragState.startX) / rect.width) * dragState.startVB.w
    const dy = ((ev.clientY - dragState.startY) / rect.height) * dragState.startVB.h
    viewBox.x = dragState.startVB.x - dx
    viewBox.y = dragState.startVB.y - dy
    applyViewBoxToSvg()
  })

  const endDrag = (ev) => {
    if (!dragState || ev.pointerId !== dragState.pointerId) return
    dragState = null
    svg.classList.remove('dragging')
    if (currentPayload) renderMap(currentPayload)
  }
  svg.addEventListener('pointerup', endDrag)
  svg.addEventListener('pointercancel', endDrag)

  svg.addEventListener(
    'wheel',
    (ev) => {
      ev.preventDefault()
      const factor = ev.deltaY < 0 ? 0.8 : 1.25
      zoomAround(factor, ev.clientX, ev.clientY)
    },
    { passive: false },
  )

  qs('zoom-in-btn').addEventListener('click', () => zoomAround(0.72))
  qs('zoom-out-btn').addEventListener('click', () => zoomAround(1.38))
  qs('zoom-fit-btn').addEventListener('click', () => {
    if (!currentPayload) return
    const bounds =
      currentPayload.presetBounds[currentPayload.state.preset] || currentPayload.geography.bounds
    viewBox = boundsToViewBox(bounds)
    renderMap(currentPayload)
  })

  resizeObserver = new ResizeObserver(() => {
    if (!currentPayload || currentPayload.state.viewMode !== 'map') return
    const bounds =
      currentPayload.presetBounds[currentPayload.state.preset] || currentPayload.geography.bounds
    const rect = qs('map-stage').getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const aspect = rect.width / rect.height
    const cx = viewBox.x + viewBox.w / 2
    const cy = viewBox.y + viewBox.h / 2
    viewBox.h = viewBox.w / aspect
    viewBox.x = cx - viewBox.w / 2
    viewBox.y = cy - viewBox.h / 2
    if (!bounds) return
    renderMap(currentPayload)
  })
  resizeObserver.observe(qs('map-stage'))
}

function wireEvents() {
  for (const tab of document.querySelectorAll(".view-tabs [role='tab']")) {
    tab.addEventListener('click', () => updateView({ viewMode: tab.dataset.view }))
  }
  qs('era-select').addEventListener('change', (ev) => updateView({ era: ev.target.value }))
  qs('region-select').addEventListener('change', (ev) => updateView({ region: ev.target.value }))
  qs('certainty-select').addEventListener('change', (ev) =>
    updateView({ certainty: ev.target.value }),
  )
  qs('tradition-select').addEventListener('change', (ev) =>
    updateView({ tradition: ev.target.value }),
  )

  let searchTimer = null
  qs('search-input').addEventListener('input', (ev) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => updateView({ search: ev.target.value }), 180)
  })

  qs('toggle-modern').addEventListener('change', (ev) =>
    updateView({ showModernLabels: ev.target.checked }),
  )
  qs('toggle-routes').addEventListener('change', (ev) =>
    updateView({ showRoutes: ev.target.checked }),
  )
  qs('toggle-rivers').addEventListener('change', (ev) =>
    updateView({ showRivers: ev.target.checked }),
  )

  qs('compare-first').addEventListener('change', (ev) =>
    updateCompare(ev.target.value, qs('compare-second').value),
  )
  qs('compare-second').addEventListener('change', (ev) =>
    updateCompare(qs('compare-first').value, ev.target.value),
  )

  qs('reset-btn').addEventListener('click', async () => {
    const next = await api('/api/reset', { method: 'POST', body: JSON.stringify({}) })
    activePresetKey = null
    lastFittedRouteId = null
    routeDisplayScope = 'all'
    render(next)
    showToast('Filters reset (notes kept).')
  })

  setupMapInteractions()
}

function connectEvents() {
  const source = new EventSource('/api/events')
  source.addEventListener('state', (ev) => {
    try {
      const payload = JSON.parse(ev.data)
      render(payload)
    } catch {
      // ignore malformed event
    }
  })
}

async function init() {
  wireEvents()
  const payload = await api('/api/state')
  render(payload)
  connectEvents()
}

init().catch((err) => {
  showToast(err?.message || 'Failed to load biblical places map.')
})

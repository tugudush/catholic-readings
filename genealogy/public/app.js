let currentPayload = null
let toastTimer = null

const ERA_ORDER = [
  { key: 'antediluvian', label: 'Antediluvian Era · Creation to Noah (Genesis 4–5)' },
  { key: 'post-flood', label: "Post-Flood Era · Noah's Sons to Terah (Genesis 10–11)" },
  { key: 'patriarchal', label: "Terah's Household & Abraham's Generation (Genesis 11, 19, 22)" },
  {
    key: 'descendants',
    label:
      "Abraham's Close Descendants · Ishmael, Keturah, Isaac, Esau, Jacob (Genesis 16, 21, 25, 35)",
  },
]

const qs = (id) => document.getElementById(id)

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag)
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null) continue
    if (key === 'className') {
      node.className = value
    } else if (key === 'textContent') {
      node.textContent = value
    } else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value)
    } else if (key === 'dataset') {
      for (const [dk, dv] of Object.entries(value)) {
        node.dataset[dk] = String(dv)
      }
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
  }, 2800)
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

function displayName(person, tradition) {
  if (tradition === 'vulgate' && person.vulgateName && person.vulgateName !== person.name) {
    return `${person.vulgateName}`
  }
  return person.name
}

const CERTAINTY_LABELS = {
  explicit: 'Explicit in text',
  regional: 'Regional',
  'symbolic-textual': 'Textual geography',
  unspecified: 'Unstated',
}

function formatLifespan(person, tradition) {
  const total = tradition === 'vulgate' ? person.vulgateTotal : person.nrsvTotal
  if (total === null || total === undefined) return '—'
  return `${total} yrs`
}

function updateControls(payload) {
  const { state, branchLabels, people, counts } = payload

  const branchSelect = qs('branch-select')
  if (branchSelect.options.length === 0) {
    for (const [key, label] of Object.entries(branchLabels)) {
      branchSelect.appendChild(el('option', { value: key, textContent: label }))
    }
  }
  branchSelect.value = state.branch
  qs('tradition-select').value = state.tradition
  const searchInput = qs('search-input')
  if (document.activeElement !== searchInput) {
    searchInput.value = state.search
  }
  qs('collateral-toggle').checked = state.showCollateral
  qs('status-stats').textContent =
    `${counts.visible} of ${counts.total} figures · ${counts.notes} note${counts.notes === 1 ? '' : 's'}`

  for (const tab of document.querySelectorAll(".view-tabs [role='tab']")) {
    const active = tab.dataset.view === state.viewMode
    tab.setAttribute('aria-selected', String(active))
    qs(`view-${tab.dataset.view}`).hidden = !active
  }

  const firstSel = qs('compare-first')
  const secondSel = qs('compare-second')
  if (firstSel.options.length === 0) {
    for (const p of people) {
      firstSel.appendChild(el('option', { value: p.id, textContent: p.name }))
      secondSel.appendChild(el('option', { value: p.id, textContent: p.name }))
    }
  }
  firstSel.value = state.comparePair[0]
  secondSel.value = state.comparePair[1]
}

function drawTreeConnectors(container, visiblePeople) {
  const oldSvg = container.querySelector('.tree-svg')
  if (oldSvg) oldSvg.remove()

  const canvasRect = container.getBoundingClientRect()
  const width = Math.max(container.scrollWidth, canvasRect.width)
  const height = Math.max(container.scrollHeight, canvasRect.height)

  const svgNS = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(svgNS, 'svg')
  svg.setAttribute('class', 'tree-svg')
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
  svg.setAttribute('aria-hidden', 'true')

  const nodes = new Map()
  for (const btn of container.querySelectorAll('.person-node[data-id]')) {
    nodes.set(btn.dataset.id, btn.getBoundingClientRect())
  }

  for (const person of visiblePeople) {
    if (!person.fatherId) continue
    const parentRect = nodes.get(person.fatherId)
    const childRect = nodes.get(person.id)
    if (!parentRect || !childRect) continue

    const x1 = parentRect.left - canvasRect.left + parentRect.width / 2
    const y1 = parentRect.bottom - canvasRect.top
    const x2 = childRect.left - canvasRect.left + childRect.width / 2
    const y2 = childRect.top - canvasRect.top
    const midY = y1 + (y2 - y1) * 0.5

    const line = document.createElementNS(svgNS, 'path')
    line.setAttribute('d', `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`)
    line.setAttribute('fill', 'none')
    line.setAttribute(
      'stroke',
      person.isCovenantLine
        ? 'var(--covenant)'
        : person.branch === 'cain'
          ? 'var(--cain)'
          : person.branch === 'textual-lxx'
            ? 'var(--lxx)'
            : person.branch === 'ishmael' || person.branch === 'keturah' || person.branch === 'esau'
              ? 'var(--ext)'
              : 'var(--terah)',
    )
    line.setAttribute('stroke-width', person.isCovenantLine ? '2.4' : '1.5')
    if (person.branch === 'textual-lxx') {
      line.setAttribute('stroke-dasharray', '5 4')
    }
    line.setAttribute('opacity', person.isCovenantLine ? '0.9' : '0.72')
    svg.appendChild(line)
  }

  container.prepend(svg)
}

function renderTree(payload) {
  const container = qs('tree-canvas')
  container.textContent = ''
  const { people, filteredIds, state } = payload
  const allowed = new Set(filteredIds)
  const visible = people.filter((p) => allowed.has(p.id))

  if (visible.length === 0) {
    container.appendChild(
      el('div', { className: 'empty-state', textContent: 'No figures match the current filters.' }),
    )
    return
  }

  const noteCounts = new Map()
  for (const note of state.notes) {
    noteCounts.set(note.personId, (noteCounts.get(note.personId) || 0) + 1)
  }

  for (const era of ERA_ORDER) {
    const eraPeople = visible.filter((p) => p.era === era.key)
    if (eraPeople.length === 0) continue

    const band = el('section', { className: 'era-band' }, [
      el('h2', { className: 'era-label', textContent: era.label }),
    ])

    const gens = [...new Set(eraPeople.map((p) => p.generation))].sort((a, b) => a - b)
    for (const gen of gens) {
      const genPeople = eraPeople.filter((p) => p.generation === gen)
      const row = el('div', { className: 'gen-row' }, [
        el('div', {
          className: 'gen-badge',
          textContent: Number.isInteger(gen) ? `Gen ${gen}` : 'LXX',
        }),
        el(
          'div',
          { className: 'gen-nodes' },
          genPeople.map((p) => {
            const notes = noteCounts.get(p.id) || 0
            const span = formatLifespan(p, state.tradition)
            const metaParts = [span !== '—' ? span : null, p.scripturalRef.split(';')[0]].filter(
              Boolean,
            )
            return el(
              'button',
              {
                type: 'button',
                className: `person-node branch-${p.branch}${state.selectedPersonId === p.id ? ' selected' : ''}`,
                dataset: { id: p.id },
                'aria-pressed': String(state.selectedPersonId === p.id),
                onClick: () => selectPerson(p.id),
              },
              [
                el('span', {
                  className: 'node-name',
                  textContent: displayName(p, state.tradition),
                }),
                el('span', { className: 'node-meta', textContent: metaParts.join(' · ') }),
                p.primaryLocation && !p.primaryLocation.startsWith('Not stated')
                  ? el('span', {
                      className: 'node-location',
                      textContent: p.primaryLocation,
                      title: p.primaryLocation,
                    })
                  : null,
                notes > 0
                  ? el('span', {
                      className: 'node-note-pill',
                      textContent: `${notes} note${notes === 1 ? '' : 's'}`,
                    })
                  : null,
              ],
            )
          }),
        ),
      ])
      band.appendChild(row)
    }
    container.appendChild(band)
  }

  requestAnimationFrame(() => drawTreeConnectors(container, visible))
}

function renderTimeline(payload) {
  const container = qs('timeline-container')
  container.textContent = ''
  const { people, filteredIds, state } = payload
  const allowed = new Set(filteredIds)
  const anchored = people.filter(
    (p) => allowed.has(p.id) && p.amBirth !== null && p.amDeath !== null,
  )

  if (anchored.length === 0) {
    container.appendChild(
      el('div', {
        className: 'empty-state',
        textContent:
          'No figures with recorded Genesis 5/11 lifespan spans match the current filters.',
      }),
    )
    return
  }

  const maxYear = 2300
  const floodPct = (1656 / maxYear) * 100

  container.appendChild(
    el('div', { className: 'timeline-axis' }, [
      el('div', { textContent: 'Patriarch' }),
      el('div', { className: 'timeline-ticks' }, [
        el('span', { textContent: 'AM 0 (Adam)' }),
        el('span', { textContent: 'AM 600' }),
        el('span', { textContent: 'AM 1200' }),
        el('span', { textContent: 'AM 1656 (Flood)' }),
        el('span', { textContent: 'AM 2300' }),
      ]),
    ]),
  )

  for (const p of anchored) {
    const death =
      state.tradition === 'vulgate' && p.id === 'arpachshad' ? p.amBirth + 338 : p.amDeath
    const leftPct = (p.amBirth / maxYear) * 100
    const widthPct = Math.max(2, ((death - p.amBirth) / maxYear) * 100)
    const span = death - p.amBirth

    container.appendChild(
      el('div', { className: 'timeline-row' }, [
        el('button', {
          type: 'button',
          className: 'timeline-name-btn',
          textContent: displayName(p, state.tradition),
          onClick: () => selectPerson(p.id),
        }),
        el('div', { className: 'timeline-track' }, [
          el('div', {
            className: 'flood-marker',
            style: `left: ${floodPct}%`,
            title: 'Flood (AM 1656 in NRSV-CE arithmetic)',
          }),
          el('div', {
            className: `timeline-bar${p.isCovenantLine ? '' : ' collateral'}${state.selectedPersonId === p.id ? ' selected' : ''}`,
            style: `left: ${leftPct}%; width: ${widthPct}%`,
            title: `${p.name}: AM ${p.amBirth}–${death} (${span} yrs)`,
            textContent: `${span} yrs`,
          }),
        ]),
      ]),
    )
  }
}

function renderTable(payload) {
  const tbody = qs('table-body')
  tbody.textContent = ''
  const { people, filteredIds, state } = payload
  const allowed = new Set(filteredIds)
  const byId = new Map(people.map((p) => [p.id, p]))
  const noteCounts = new Map()
  for (const n of state.notes) noteCounts.set(n.personId, (noteCounts.get(n.personId) || 0) + 1)

  for (const p of people.filter((item) => allowed.has(item.id))) {
    const isV = state.tradition === 'vulgate'
    const ageAtSon = isV ? p.vulgateAgeAtSon : p.nrsvAgeAtSon
    const rem = isV ? p.vulgateRemaining : p.nrsvRemaining
    const total = isV ? p.vulgateTotal : p.nrsvTotal
    const father = p.fatherId ? byId.get(p.fatherId) : null

    tbody.appendChild(
      el(
        'tr',
        {
          className: state.selectedPersonId === p.id ? 'selected-row' : '',
          onClick: () => selectPerson(p.id),
        },
        [
          el('td', { textContent: String(p.generation) }),
          el('td', { textContent: displayName(p, state.tradition) }),
          el('td', { textContent: p.branch }),
          el('td', { textContent: father ? displayName(father, state.tradition) : '—' }),
          el('td', { textContent: ageAtSon ?? '—' }),
          el('td', { textContent: rem ?? '—' }),
          el('td', { textContent: total ?? '—' }),
          el('td', { textContent: p.scripturalRef }),
          el('td', { className: 'table-location', textContent: p.primaryLocation || '—' }),
          el('td', { textContent: noteCounts.get(p.id) ? `${noteCounts.get(p.id)}` : '—' }),
        ],
      ),
    )
  }
}

function renderGuide(payload) {
  const container = qs('guide-container')
  container.textContent = ''
  for (const item of payload.readingGuide) {
    container.appendChild(
      el('article', { className: 'guide-card' }, [
        el('span', { className: 'guide-authority', textContent: item.authority }),
        el('h3', { textContent: item.title }),
        el('p', { textContent: item.body }),
      ]),
    )
  }
  const sources = qs('sources-list')
  sources.textContent = ''
  for (const src of payload.metadata.sources) {
    sources.appendChild(el('li', { textContent: src }))
  }
}

function renderInspector(payload) {
  const container = qs('inspector-content')
  container.textContent = ''
  const { selectedPerson, people, state } = payload

  if (!selectedPerson) {
    container.appendChild(
      el('div', {
        className: 'empty-state',
        textContent:
          'Select any figure to inspect their Scripture citations, textual variants, family links, and study notes.',
      }),
    )
    return
  }

  const byId = new Map(people.map((p) => [p.id, p]))
  const father = selectedPerson.fatherId ? byId.get(selectedPerson.fatherId) : null
  const children = people.filter((p) => p.fatherId === selectedPerson.id)
  const personNotes = state.notes.filter((n) => n.personId === selectedPerson.id)

  container.appendChild(
    el(
      'div',
      { className: 'tag-row' },
      (selectedPerson.tags || []).map((t) => el('span', { className: 'tag', textContent: t })),
    ),
  )
  container.appendChild(el('h2', { textContent: selectedPerson.name }))
  if (selectedPerson.vulgateName && selectedPerson.vulgateName !== selectedPerson.name) {
    container.appendChild(
      el('p', {
        className: 'inspector-sub',
        textContent: `Vulgate / Douay-Rheims: ${selectedPerson.vulgateName}`,
      }),
    )
  }
  container.appendChild(
    el('p', { className: 'inspector-summary', textContent: selectedPerson.summary }),
  )

  const kv = el('dl', { className: 'inspector-kv' }, [
    el('dt', { textContent: 'Generation' }),
    el('dd', {
      textContent: Number.isInteger(selectedPerson.generation)
        ? `#${selectedPerson.generation} from Adam`
        : 'Septuagint / Luke 3:36 witness',
    }),
    el('dt', { textContent: 'Scripture' }),
    el('dd', { textContent: selectedPerson.scripturalRef }),
    el('dt', { textContent: 'Locations' }),
    el('dd', { textContent: selectedPerson.primaryLocation || 'Not stated in Genesis' }),
    el('dt', { textContent: 'Father' }),
    el('dd', {}, [
      father
        ? el('button', {
            type: 'button',
            className: 'link-btn',
            textContent: father.name,
            onClick: () => selectPerson(father.id),
          })
        : 'None (first creation)',
    ]),
    selectedPerson.motherName ? el('dt', { textContent: 'Mother' }) : null,
    selectedPerson.motherName ? el('dd', { textContent: selectedPerson.motherName }) : null,
    selectedPerson.spouseNames?.length ? el('dt', { textContent: 'Spouse(s)' }) : null,
    selectedPerson.spouseNames?.length
      ? el('dd', { textContent: selectedPerson.spouseNames.join('; ') })
      : null,
    el('dt', { textContent: 'NRSV-CE' }),
    el('dd', {
      textContent:
        selectedPerson.nrsvTotal !== null
          ? `${selectedPerson.nrsvAgeAtSon !== null ? `Son at ${selectedPerson.nrsvAgeAtSon} · ` : ''}${selectedPerson.nrsvRemaining !== null ? `Rem. ${selectedPerson.nrsvRemaining} · ` : ''}Total ${selectedPerson.nrsvTotal} yrs`
          : 'Not stated',
    }),
    el('dt', { textContent: 'Vulgate' }),
    el('dd', {
      textContent:
        selectedPerson.vulgateTotal !== null
          ? `${selectedPerson.vulgateAgeAtSon !== null ? `Son at ${selectedPerson.vulgateAgeAtSon} · ` : ''}${selectedPerson.vulgateRemaining !== null ? `Rem. ${selectedPerson.vulgateRemaining} · ` : ''}Total ${selectedPerson.vulgateTotal} yrs`
          : 'Not stated',
    }),
  ])
  container.appendChild(kv)

  if (children.length > 0) {
    const list = el('p', { className: 'inspector-sub' }, [
      el('strong', { textContent: 'Children in tree: ' }),
      ...children.flatMap((c, i) => [
        i > 0 ? ', ' : null,
        el('button', {
          type: 'button',
          className: 'link-btn',
          textContent: c.name,
          onClick: () => selectPerson(c.id),
        }),
      ]),
    ])
    container.appendChild(list)
  }

  if (selectedPerson.childrenSummary?.length) {
    container.appendChild(
      el('div', { className: 'inspector-note-box' }, [
        el('strong', { textContent: 'Recorded Descendants:' }),
        el(
          'ul',
          { style: 'margin: 0.25rem 0 0; padding-left: 1.1rem;' },
          selectedPerson.childrenSummary.map((line) => el('li', { textContent: line })),
        ),
      ]),
    )
  }

  container.appendChild(
    el('div', { className: 'inspector-note-box', textContent: selectedPerson.note }),
  )
  if (selectedPerson.lxxNote) {
    container.appendChild(
      el('div', {
        className: 'inspector-note-box lxx',
        textContent: `Septuagint / Luke Note: ${selectedPerson.lxxNote}`,
      }),
    )
  }

  const locationHistory = selectedPerson.locationHistory || []
  if (locationHistory.length > 0) {
    container.appendChild(
      el('section', { className: 'location-section', 'aria-label': 'Location history' }, [
        el('h3', {
          textContent: `Location History (${locationHistory.length})`,
        }),
        el(
          'ol',
          { className: 'location-history' },
          locationHistory.map((loc) =>
            el('li', { className: `location-stop certainty-${loc.certainty}` }, [
              el('div', { className: 'location-stop-head' }, [
                el('span', { className: 'location-role', textContent: loc.role }),
                el('span', {
                  className: `location-badge certainty-${loc.certainty}`,
                  textContent: CERTAINTY_LABELS[loc.certainty] || loc.certainty,
                }),
              ]),
              el('div', { className: 'location-place', textContent: loc.place }),
              loc.modernContext
                ? el('div', { className: 'location-modern', textContent: loc.modernContext })
                : null,
              el('div', { className: 'location-ref', textContent: loc.scripturalRef }),
              loc.note ? el('div', { className: 'location-note', textContent: loc.note }) : null,
            ]),
          ),
        ),
      ]),
    )
  }

  const notesSection = el('section', { className: 'notes-section' }, [
    el('h3', { textContent: `Study Notes (${personNotes.length})` }),
  ])

  const textarea = el('textarea', {
    id: 'new-note-text',
    placeholder: `Add a study note for ${selectedPerson.name}…`,
    maxlength: 1000,
    'aria-label': `Add a study note for ${selectedPerson.name}`,
  })

  const form = el(
    'form',
    {
      className: 'note-form',
      onSubmit: async (event) => {
        event.preventDefault()
        const text = textarea.value.trim()
        if (!text) return
        const updated = await api('/api/notes', {
          method: 'POST',
          body: JSON.stringify({ personId: selectedPerson.id, text }),
        })
        textarea.value = ''
        applyPayload(updated)
        showToast(`Saved note on ${selectedPerson.name}`)
      },
    },
    [
      textarea,
      el('button', { type: 'submit', className: 'btn-primary', textContent: 'Save Note' }),
    ],
  )
  notesSection.appendChild(form)

  if (personNotes.length > 0) {
    notesSection.appendChild(
      el(
        'ul',
        { className: 'note-list' },
        personNotes.map((n) =>
          el('li', { className: 'note-item' }, [
            el('div', { textContent: n.text }),
            el('div', { className: 'note-item-head' }, [
              el('span', { textContent: new Date(n.createdAt).toLocaleString() }),
              el('button', {
                type: 'button',
                className: 'btn-danger-link',
                textContent: 'Delete',
                onClick: async () => {
                  const updated = await api(`/api/notes/${encodeURIComponent(n.id)}`, {
                    method: 'DELETE',
                  })
                  applyPayload(updated)
                  showToast('Note deleted')
                },
              }),
            ]),
          ]),
        ),
      ),
    )
  }

  container.appendChild(notesSection)
}

function renderCompare(payload) {
  const out = qs('compare-result')
  out.textContent = ''
  const cmp = payload.comparison
  if (!cmp) {
    out.textContent = 'Select two valid figures to compare.'
    return
  }
  const items = [
    `${cmp.first.name} (Gen ${cmp.first.generation}) vs. ${cmp.second.name} (Gen ${cmp.second.generation})`,
    `Generation gap: ${Math.abs(cmp.generationDifference)} generation(s)`,
    cmp.commonAncestor
      ? `Common ancestor: ${cmp.commonAncestor.name} (${cmp.stepsFromCommonAncestor.first} / ${cmp.stepsFromCommonAncestor.second} steps)`
      : 'No common paternal link in current records',
    cmp.lifespanDifferenceNrsv !== null
      ? `NRSV-CE lifespan delta: ${cmp.lifespanDifferenceNrsv > 0 ? '+' : ''}${cmp.lifespanDifferenceNrsv} yrs`
      : 'Lifespan delta unavailable (at least one age unrecorded)',
    cmp.overlapYearsNrsv !== null ? `NRSV-CE narrative overlap: ${cmp.overlapYearsNrsv} yrs` : null,
  ].filter(Boolean)

  for (const line of items) {
    out.appendChild(el('div', { textContent: line }))
  }
}

function applyPayload(payload) {
  currentPayload = payload
  updateControls(payload)
  renderTree(payload)
  renderTimeline(payload)
  renderTable(payload)
  renderGuide(payload)
  renderInspector(payload)
  renderCompare(payload)
}

async function updateView(patch) {
  const updated = await api('/api/view', { method: 'POST', body: JSON.stringify(patch) })
  applyPayload(updated)
}

async function selectPerson(personId) {
  await updateView({ selectedPersonId: personId })
  const person = currentPayload?.selectedPerson
  if (person) announce(`Selected ${person.name}`)
}

function wireEvents() {
  for (const tab of document.querySelectorAll(".view-tabs [role='tab']")) {
    tab.addEventListener('click', () => updateView({ viewMode: tab.dataset.view }))
  }

  qs('branch-select').addEventListener('change', (e) => updateView({ branch: e.target.value }))
  qs('tradition-select').addEventListener('change', (e) =>
    updateView({ tradition: e.target.value }),
  )
  qs('collateral-toggle').addEventListener('change', (e) =>
    updateView({ showCollateral: e.target.checked }),
  )

  let searchTimer = null
  qs('search-input').addEventListener('input', (e) => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => updateView({ search: e.target.value }), 180)
  })

  qs('compare-first').addEventListener('change', () => {
    api('/api/compare', {
      method: 'POST',
      body: JSON.stringify({
        firstPersonId: qs('compare-first').value,
        secondPersonId: qs('compare-second').value,
      }),
    }).then(applyPayload)
  })

  qs('compare-second').addEventListener('change', () => {
    api('/api/compare', {
      method: 'POST',
      body: JSON.stringify({
        firstPersonId: qs('compare-first').value,
        secondPersonId: qs('compare-second').value,
      }),
    }).then(applyPayload)
  })

  qs('reset-btn').addEventListener('click', async () => {
    const updated = await api('/api/reset', {
      method: 'POST',
      body: JSON.stringify({ clearNotes: false }),
    })
    applyPayload(updated)
    showToast('View reset (notes preserved)')
  })

  window.addEventListener('resize', () => {
    if (currentPayload && currentPayload.state.viewMode === 'tree') {
      const allowed = new Set(currentPayload.filteredIds)
      drawTreeConnectors(
        qs('tree-canvas'),
        currentPayload.people.filter((p) => allowed.has(p.id)),
      )
    }
  })

  const events = new EventSource('/api/events')
  events.addEventListener('state', (event) => {
    try {
      applyPayload(JSON.parse(event.data))
    } catch {
      // ignore malformed event
    }
  })
}

async function init() {
  wireEvents()
  const payload = await api('/api/state')
  applyPayload(payload)
}

init().catch(() => {
  showToast('Failed to load genealogy data.')
})

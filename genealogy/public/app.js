let currentPayload = null
let toastTimer = null

const ERA_ORDER = [
  { key: 'antediluvian', label: 'Antediluvian Era · Creation to Noah (Genesis 4–5)' },
  { key: 'post-flood', label: "Post-Flood Era · Noah's Sons to Terah (Genesis 10–11)" },
  {
    key: 'patriarchal',
    label: "Terah's Household & Abraham's Generation (Genesis 11, 19, 22; Job)",
  },
  {
    key: 'descendants',
    label:
      "Abraham's Close Descendants · Ishmael, Keturah, Isaac, Esau, Jacob & Joseph (Genesis 16–50)",
  },
  {
    key: 'exodus-judges',
    label: 'Tribes of Israel, Exodus & Judges · Judah to Jesse, Levi/Moses, Ruth & Samuel',
  },
  {
    key: 'united-kingdom',
    label: 'United Monarchy · Saul, David, Solomon & Nathan (1–2 Samuel; 1 Kings)',
  },
  {
    key: 'divided-exile',
    label: 'Divided Kingdom & Exile · Matt 1 Kings, Luke 3 Nathan Line & Major Prophets',
  },
  {
    key: 'post-exile',
    label: 'Post-Exilic & Second Temple · Shealtiel, Zerubbabel, Esther, Judith & Maccabees',
  },
  {
    key: 'holy-family',
    label: 'Holy Family · Jesus Christ, Blessed Virgin Mary, St. Joseph & Kin (Matt 1; Luke 1–3)',
  },
  {
    key: 'apostles',
    label: 'The Apostles · The Twelve, St. Matthias, St. Paul & Apostolic Kin (Gospels & Acts)',
  },
  {
    key: 'nt-figures',
    label: 'Major New Testament Figures · Witnesses, Evangelists & Early Church Leaders',
  },
]

const EVIDENCE_LABELS = {
  scripture: 'Sacred Scripture',
  tradition: 'Church Tradition / Liturgy',
  harmonization: 'Early Harmonization',
  'textual-variant': 'Textual Variant (LXX / Luke)',
  unrecorded: 'Parentage Unrecorded in Scripture',
}

const PARENTAGE_LABELS = {
  legal: 'Legal / foster father',
  traditional: 'Traditional father',
  'textual-lxx': 'Textual witness link',
  kinship: 'Kinship link',
}

const SECONDARY_KIND_LABELS = {
  legal: 'Legal / Convergence',
  mother: 'Mother',
  spouse: 'Spouse',
  sibling: 'Sibling',
  kin: 'Kinship',
  tradition: 'Tradition',
  successor: 'Successor',
  companion: 'Companion',
  'omitted-king': 'Matt 1 Compression',
}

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

function branchStroke(person) {
  if (person.isCovenantLine || person.branch === 'royal-matthew') return 'var(--covenant)'
  if (person.branch === 'luke-nathan') return 'var(--luke)'
  if (person.branch === 'mary-tradition') return 'var(--marian)'
  if (person.branch === 'apostle') return 'var(--apostle)'
  if (person.branch === 'ot-notable') return 'var(--ot-notable)'
  if (person.branch === 'nt-notable') return 'var(--nt-notable)'
  if (person.branch === 'cain') return 'var(--cain)'
  if (person.branch === 'textual-lxx') return 'var(--lxx)'
  if (person.branch === 'ishmael' || person.branch === 'keturah' || person.branch === 'esau') {
    return 'var(--ext)'
  }
  return 'var(--terah)'
}

function appendCurve(svg, svgNS, parentRect, childRect, canvasRect, stroke, width, dash, opacity) {
  const x1 = parentRect.left - canvasRect.left + parentRect.width / 2
  const y1 = parentRect.bottom - canvasRect.top
  const x2 = childRect.left - canvasRect.left + childRect.width / 2
  const y2 = childRect.top - canvasRect.top
  const midY = y1 + (y2 - y1) * 0.5

  const line = document.createElementNS(svgNS, 'path')
  line.setAttribute('d', `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`)
  line.setAttribute('fill', 'none')
  line.setAttribute('stroke', stroke)
  line.setAttribute('stroke-width', String(width))
  if (dash) line.setAttribute('stroke-dasharray', dash)
  line.setAttribute('opacity', String(opacity))
  svg.appendChild(line)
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
    const childRect = nodes.get(person.id)
    if (!childRect) continue

    if (person.fatherId) {
      const parentRect = nodes.get(person.fatherId)
      if (parentRect) {
        const dash =
          person.parentageKind === 'legal'
            ? '6 3'
            : person.parentageKind === 'traditional'
              ? '3 3'
              : person.branch === 'textual-lxx'
                ? '5 4'
                : null
        appendCurve(
          svg,
          svgNS,
          parentRect,
          childRect,
          canvasRect,
          branchStroke(person),
          person.isCovenantLine ? 2.4 : 1.6,
          dash,
          person.isCovenantLine ? 0.9 : 0.72,
        )
      }
    }

    if (person.motherId) {
      const motherRect = nodes.get(person.motherId)
      if (motherRect) {
        appendCurve(
          svg,
          svgNS,
          motherRect,
          childRect,
          canvasRect,
          'var(--marian)',
          1.7,
          person.id === 'jesus' ? null : '4 3',
          0.78,
        )
      }
    }

    for (const link of person.secondaryLinks || []) {
      if (link.kind !== 'legal') continue
      const targetRect = nodes.get(link.targetId)
      if (targetRect && targetRect.top < childRect.top) {
        appendCurve(svg, svgNS, targetRect, childRect, canvasRect, 'var(--luke)', 1.5, '5 4', 0.65)
      }
    }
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
      const firstLabel = genPeople.find((p) => p.generationLabel)?.generationLabel
      const badgeText = firstLabel
        ? Number.isInteger(gen) && gen <= 33
          ? `Gen ${gen}`
          : firstLabel
        : Number.isInteger(gen)
          ? `Gen ${gen}`
          : 'LXX'
      const row = el('div', { className: 'gen-row' }, [
        el('div', {
          className: 'gen-badge',
          textContent: badgeText,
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
          el('td', { textContent: p.generationLabel || String(p.generation) }),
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
  const motherNode = selectedPerson.motherId ? byId.get(selectedPerson.motherId) : null
  const children = people.filter(
    (p) => p.fatherId === selectedPerson.id || p.motherId === selectedPerson.id,
  )
  const personNotes = state.notes.filter((n) => n.personId === selectedPerson.id)

  if (selectedPerson.evidenceLevel) {
    container.appendChild(
      el('div', {
        className: `evidence-badge evidence-${selectedPerson.evidenceLevel}`,
        textContent: EVIDENCE_LABELS[selectedPerson.evidenceLevel] || selectedPerson.evidenceLevel,
      }),
    )
  }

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

  const fatherLabel =
    selectedPerson.parentageKind && PARENTAGE_LABELS[selectedPerson.parentageKind]
      ? PARENTAGE_LABELS[selectedPerson.parentageKind]
      : 'Father'

  const kv = el('dl', { className: 'inspector-kv' }, [
    el('dt', { textContent: 'Generation / Era' }),
    el('dd', {
      textContent: selectedPerson.generationLabel
        ? `${selectedPerson.generationLabel} (step #${selectedPerson.generation})`
        : Number.isInteger(selectedPerson.generation)
          ? `#${selectedPerson.generation} from Adam`
          : 'Septuagint / Luke witness',
    }),
    el('dt', { textContent: 'Scripture' }),
    el('dd', { textContent: selectedPerson.scripturalRef }),
    el('dt', { textContent: 'Locations' }),
    el('dd', { textContent: selectedPerson.primaryLocation || 'Not stated in Scripture' }),
    el('dt', { textContent: fatherLabel }),
    el('dd', {}, [
      father
        ? el('button', {
            type: 'button',
            className: 'link-btn',
            textContent: father.name,
            onClick: () => selectPerson(father.id),
          })
        : selectedPerson.id === 'adam'
          ? 'None (first creation)'
          : 'Not stated / unrecorded in Scripture',
      selectedPerson.id === 'jesus'
        ? el('span', {
            className: 'parentage-note',
            textContent: 'Not biological — conceived by the Holy Spirit (Matt 1:18; Luke 1:35)',
          })
        : selectedPerson.id === 'mary'
          ? el('span', {
              className: 'parentage-note',
              textContent: 'Named in liturgical tradition (July 26), not canonical Scripture',
            })
          : null,
    ]),
    selectedPerson.motherName || motherNode ? el('dt', { textContent: 'Mother' }) : null,
    selectedPerson.motherName || motherNode
      ? el('dd', {}, [
          motherNode
            ? el('button', {
                type: 'button',
                className: 'link-btn',
                textContent: motherNode.name,
                onClick: () => selectPerson(motherNode.id),
              })
            : selectedPerson.motherName,
        ])
      : null,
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

  const secondaryLinks = selectedPerson.secondaryLinks || []
  if (secondaryLinks.length > 0) {
    container.appendChild(
      el(
        'section',
        { className: 'secondary-links-section', 'aria-label': 'Related kinship and textual links' },
        [
          el('h3', { textContent: `Related Links (${secondaryLinks.length})` }),
          el(
            'ul',
            { className: 'secondary-links-list' },
            secondaryLinks.map((lnk) => {
              const target = byId.get(lnk.targetId)
              if (!target) return null
              return el('li', { className: 'secondary-link-item' }, [
                el('span', {
                  className: 'secondary-link-kind',
                  textContent: SECONDARY_KIND_LABELS[lnk.kind] || lnk.kind,
                }),
                el('button', {
                  type: 'button',
                  className: 'link-btn',
                  textContent: target.name,
                  onClick: () => selectPerson(target.id),
                }),
                el('span', { textContent: ` — ${lnk.label}` }),
              ])
            }),
          ),
        ],
      ),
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

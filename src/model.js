// Project data model, card sizes, defaults and the sample deck.
// All lengths are in millimetres. Font sizes are in points.

export const APP_NAME = 'Deckpress'
export const PROJECT_VERSION = 1

export const CARD_SIZES = {
  poker: { w: 63.5, h: 88.9, label: 'Poker 63.5 × 88.9' },
  bridge: { w: 57.15, h: 88.9, label: 'Bridge 57.2 × 88.9' },
  euro: { w: 59, h: 92, label: 'Euro 59 × 92' },
  mini: { w: 41, h: 63, label: 'Mini 41 × 63' },
  tarot: { w: 70, h: 120, label: 'Tarot 70 × 120' },
  square: { w: 70, h: 70, label: 'Square 70 × 70' },
}

export const PAGE_SIZES = {
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'Letter' },
  a3: { w: 297, h: 420, label: 'A3' },
}

export const FONTS = {
  sans: { label: 'Inter', css: '"Inter", "Helvetica Neue", Arial, sans-serif' },
  serif: { label: 'Merriweather', css: '"Merriweather", Georgia, serif' },
  fantasy: { label: 'Cinzel', css: '"Cinzel", "Trajan Pro", Georgia, serif' },
  comic: { label: 'Bangers', css: '"Bangers", Impact, "Arial Black", sans-serif' },
  mono: { label: 'JetBrains Mono', css: '"JetBrains Mono", "Courier New", monospace' },
}

let idCounter = 0
export const newId = (p = 'l') => `${p}${Date.now().toString(36)}${(idCounter++).toString(36)}`

export function makeLayer(type, over = {}) {
  const base = {
    id: newId(),
    type,
    name: type,
    x: 6, y: 6, w: 40, h: 12,
    hidden: false,
    opacity: 1,
  }
  if (type === 'text') {
    Object.assign(base, {
      name: 'Text', text: 'Text', font: 'sans', size: 11, bold: false, italic: false,
      color: '#1b1b1b', align: 'left', valign: 'top', autofit: true, lineHeight: 1.2,
    })
  } else if (type === 'image') {
    Object.assign(base, { name: 'Image', w: 40, h: 30, src: '', fit: 'cover', radius: 0 })
  } else if (type === 'rect') {
    Object.assign(base, { name: 'Box', fill: '#e8e2d4', stroke: '#1b1b1b', strokeW: 0, radius: 2 })
  } else if (type === 'ellipse') {
    Object.assign(base, { name: 'Circle', w: 14, h: 14, fill: '#e4572e', stroke: '#1b1b1b', strokeW: 0 })
  }
  return Object.assign(base, over)
}

export function blankProject() {
  return {
    version: PROJECT_VERSION,
    name: 'Untitled deck',
    data: { columns: [], rows: [] },
    settings: { size: 'poker', w: 63.5, h: 88.9, bleed: 3, qtyColumn: '', nameColumn: '' },
    front: { bg: '#ffffff', layers: [] },
    back: { bg: '#1f3a32', layers: [] },
    rules: [],
    images: {},
  }
}

// A small fantasy deck that shows every feature: bound text, an icon circle
// whose colour follows the card type, quantities, and a card back.
export function sampleProject() {
  const p = blankProject()
  p.name = 'Elements sample'
  p.data.columns = ['name', 'type', 'cost', 'power', 'text', 'qty']
  p.data.rows = [
    ['Ember Fox', 'Fire', '1', '2', 'When played, deal 1 damage to any card.', '3'],
    ['Lava Golem', 'Fire', '4', '6', 'Cannot attack on the turn it is played.', '1'],
    ['Phoenix Ash', 'Fire', '3', '3', 'When destroyed, return it to your hand at the end of the turn.', '1'],
    ['Tide Caller', 'Water', '2', '1', 'Draw a card. If you control another Water card, draw two instead.', '2'],
    ['Reef Guard', 'Water', '3', '4', 'Blocks first.', '2'],
    ['Mistwalker', 'Water', '2', '2', 'Cannot be blocked by cards with power 3 or more.', '1'],
    ['Stone Warden', 'Earth', '3', '5', 'Takes 1 less damage from every source.', '2'],
    ['Root Weaver', 'Earth', '1', '1', 'Gain 1 extra mana next turn.', '3'],
    ['Old Mountain', 'Earth', '6', '9', 'Can only be played if you control two other Earth cards.', '1'],
  ].map((r) => Object.fromEntries(p.data.columns.map((c, i) => [c, r[i]])))
  p.settings.qtyColumn = 'qty'
  p.settings.nameColumn = 'name'
  p.front.bg = '#f4efe3'
  const frame = makeLayer('rect', { name: 'Frame', x: 3, y: 3, w: 57.5, h: 82.9, fill: '#fffdf7', stroke: '#2b2b2b', strokeW: 0.6, radius: 3 })
  const art = makeLayer('rect', { name: 'Art box', x: 6, y: 16, w: 51.5, h: 34, fill: '#d9cfb8', stroke: '#2b2b2b', strokeW: 0.4, radius: 1.5 })
  const artImg = makeLayer('image', { name: 'Art', x: 6, y: 16, w: 51.5, h: 34, src: '{{type}}', fit: 'cover', radius: 1.5 })
  const title = makeLayer('text', { name: 'Name', x: 6, y: 6, w: 40, h: 8, text: '{{name}}', font: 'fantasy', size: 12, bold: true, valign: 'middle' })
  const cost = makeLayer('ellipse', { name: 'Cost gem', x: 48, y: 5, w: 10, h: 10, fill: '#8a8a8a', stroke: '#2b2b2b', strokeW: 0.5 })
  const costT = makeLayer('text', { name: 'Cost', x: 48, y: 5, w: 10, h: 10, text: '{{cost}}', font: 'sans', size: 14, bold: true, color: '#ffffff', align: 'center', valign: 'middle' })
  const type = makeLayer('text', { name: 'Type', x: 6, y: 51.5, w: 51.5, h: 5, text: '{{type}}', font: 'sans', size: 7, italic: true, color: '#5b5346', valign: 'middle' })
  const rules = makeLayer('text', { name: 'Rules', x: 6, y: 57, w: 51.5, h: 18, text: '{{text}}', font: 'serif', size: 9, color: '#1b1b1b', lineHeight: 1.3 })
  const pow = makeLayer('rect', { name: 'Power box', x: 45, y: 76, w: 13, h: 8, fill: '#2b2b2b', radius: 1.5 })
  const powT = makeLayer('text', { name: 'Power', x: 45, y: 76, w: 13, h: 8, text: '{{power}}', font: 'sans', size: 13, bold: true, color: '#ffffff', align: 'center', valign: 'middle' })
  p.front.layers = [frame, art, artImg, title, cost, costT, type, rules, pow, powT]
  p.rules = [
    { id: newId('r'), column: 'type', op: 'eq', value: 'Fire', layerId: cost.id, prop: 'fill', newValue: '#e4572e' },
    { id: newId('r'), column: 'type', op: 'eq', value: 'Water', layerId: cost.id, prop: 'fill', newValue: '#2f7fd0' },
    { id: newId('r'), column: 'type', op: 'eq', value: 'Earth', layerId: cost.id, prop: 'fill', newValue: '#4f8a3a' },
    { id: newId('r'), column: 'type', op: 'eq', value: 'Fire', layerId: frame.id, prop: 'stroke', newValue: '#e4572e' },
    { id: newId('r'), column: 'type', op: 'eq', value: 'Water', layerId: frame.id, prop: 'stroke', newValue: '#2f7fd0' },
    { id: newId('r'), column: 'type', op: 'eq', value: 'Earth', layerId: frame.id, prop: 'stroke', newValue: '#4f8a3a' },
  ]
  p.images = SAMPLE_ART
  p.back.bg = '#1f3a32'
  p.back.layers = [
    makeLayer('rect', { name: 'Border', x: 4, y: 4, w: 55.5, h: 80.9, fill: '#1f3a32', stroke: '#e9c46a', strokeW: 0.8, radius: 3 }),
    makeLayer('ellipse', { name: 'Seal', x: 16.75, y: 29.45, w: 30, h: 30, fill: '#e9c46a', stroke: '#1f3a32', strokeW: 0 }),
    makeLayer('text', { name: 'Title', x: 18.75, y: 39.45, w: 26, h: 10, text: 'ELEMENTS', font: 'fantasy', size: 9, bold: true, color: '#1f3a32', align: 'center', valign: 'middle' }),
  ]
  return p
}

// Simple scene art for the sample deck, one per card type.
const svg = (body) => `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200">${body}</svg>`)}`
const SAMPLE_ART = {
  'Fire.svg': svg('<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b0d0c"/><stop offset="1" stop-color="#b3361b"/></linearGradient></defs><rect width="300" height="200" fill="url(#g)"/><path d="M150 30c20 40 60 55 60 100a60 60 0 0 1-120 0c0-30 20-40 25-65 10 15 15 25 20 25 5-20 5-40 15-60z" fill="#f4a259"/><path d="M150 95c12 20 30 28 30 50a30 30 0 0 1-60 0c0-18 15-25 18-38 5 8 8 12 12 12z" fill="#ffe066"/><rect y="180" width="300" height="20" fill="#2a0a08"/>'),
  'Water.svg': svg('<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f5"/><stop offset="1" stop-color="#2f7fd0"/></linearGradient></defs><rect width="300" height="200" fill="url(#g)"/><path d="M0 120q37-25 75 0t75 0 75 0 75 0v80H0z" fill="#1d5fa3"/><path d="M0 150q37-25 75 0t75 0 75 0 75 0v50H0z" fill="#123f70"/><path d="M150 35c18 30 34 45 34 65a34 34 0 0 1-68 0c0-20 16-35 34-65z" fill="#e9f6fd"/>'),
  'Earth.svg': svg('<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e7b8"/><stop offset="1" stop-color="#d8c27a"/></linearGradient></defs><rect width="300" height="200" fill="url(#g)"/><circle cx="235" cy="55" r="22" fill="#f4a259"/><path d="M0 170l70-95 45 55 50-85 70 100 65-40v95H0z" fill="#4f8a3a"/><path d="M165 45l22 32-14-6-8 14-10-12z" fill="#f4efe3"/><rect y="170" width="300" height="30" fill="#3b5e2b"/>'),
}

// Rows can arrive with numbers, null or dates from spreadsheets; keep strings.
export function cellText(v) {
  if (v === null || v === undefined) return ''
  if (v instanceof Date) return v.toLocaleDateString()
  return String(v)
}

export function fillTemplate(str, row) {
  if (!str) return ''
  return String(str).replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, key) => {
    if (!row) return ''
    if (key in row) return cellText(row[key])
    const k = Object.keys(row).find((c) => c.toLowerCase() === key.toLowerCase())
    return k ? cellText(row[k]) : ''
  })
}

export function ruleMatches(rule, row) {
  const v = cellText(row?.[rule.column]).trim().toLowerCase()
  const t = cellText(rule.value).trim().toLowerCase()
  switch (rule.op) {
    case 'neq': return v !== t
    case 'contains': return t !== '' && v.includes(t)
    case 'empty': return v === ''
    case 'notempty': return v !== ''
    default: return v === t
  }
}

// Returns the side's layers with every matching rule applied for this row.
export function resolveLayers(side, rules, row) {
  const byId = new Map(side.layers.map((l) => [l.id, { ...l }]))
  for (const r of rules || []) {
    const l = byId.get(r.layerId)
    if (!l || !ruleMatches(r, row)) continue
    if (r.prop === 'hidden') l.hidden = true
    else if (r.prop === 'shown') l.hidden = false
    else l[r.prop] = r.newValue
  }
  return side.layers.map((l) => byId.get(l.id))
}

// Expands rows by the quantity column (1 when missing or not a number).
export function expandRows(project) {
  const { rows } = project.data
  const q = project.settings.qtyColumn
  const out = []
  rows.forEach((row, i) => {
    let n = 1
    if (q) {
      const parsed = parseInt(cellText(row[q]), 10)
      n = Number.isFinite(parsed) ? Math.max(0, Math.min(parsed, 500)) : 1
    }
    for (let k = 0; k < n; k++) out.push({ row, index: i })
  })
  return out
}

export function cardLabel(project, row, index) {
  const c = project.settings.nameColumn || project.data.columns[0]
  const s = c ? cellText(row?.[c]).trim() : ''
  return s || `Card ${index + 1}`
}

export function safeFileName(s) {
  return (s || 'card').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '').replace(/\s+/g, '_').slice(0, 60) || 'card'
}

// Validates and upgrades a parsed project file.
export function normalizeProject(p) {
  if (!p || typeof p !== 'object' || !p.front || !p.data) throw new Error('not a project')
  const base = blankProject()
  const out = {
    ...base,
    ...p,
    settings: { ...base.settings, ...(p.settings || {}) },
    data: { columns: Array.isArray(p.data.columns) ? p.data.columns.map(String) : [], rows: Array.isArray(p.data.rows) ? p.data.rows : [] },
    front: { ...base.front, ...p.front, layers: Array.isArray(p.front.layers) ? p.front.layers : [] },
    back: { ...base.back, ...(p.back || {}), layers: Array.isArray(p.back?.layers) ? p.back.layers : [] },
    rules: Array.isArray(p.rules) ? p.rules : [],
    images: p.images && typeof p.images === 'object' ? p.images : {},
  }
  // Only keep images that are inline data URLs.
  for (const k of Object.keys(out.images)) {
    if (typeof out.images[k] !== 'string' || !out.images[k].startsWith('data:image/')) delete out.images[k]
  }
  return out
}

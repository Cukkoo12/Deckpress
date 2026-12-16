// Builds a deterministic card table for manual and automated checks.
// Usage: node tests/fixtures/make-deck.mjs [rows] > deck.csv
// Mixes short and very long rules text, commas, quotes, line breaks, Turkish
// letters, emoji, blank and invalid quantities, and types that have no image.

export const TYPES = ['Fire', 'Water', 'Earth', 'Air', 'Shadow']
const PREFIX = ['Ember', 'Tide', 'Stone', 'Gale', 'Dusk', 'Frost', 'Moss', 'Storm', 'Ash', 'Coral', 'Iron', 'Wisp', 'Hollow', 'Bright', 'Thorn', 'Silent', 'Gilded', 'Wild']
const NOUN = ['Fox', 'Golem', 'Caller', 'Guard', 'Walker', 'Warden', 'Weaver', 'Mountain', 'Raven', 'Serpent', 'Sprite', 'Knight', 'Oracle', 'Hound', 'Drake']

const SHORT = ['Blocks first.', 'Draw a card.', 'Gain 1 extra mana next turn.', 'Cannot attack on the turn it is played.']
const MEDIUM = [
  'When played, deal 1 damage to any card.',
  'When destroyed, return it to your hand at the end of the turn.',
  'Draw a card. If you control another Water card, draw two instead.',
  'Can only be played if you control two other Earth cards.',
]
const LONG = 'At the start of your turn, choose one: deal 2 damage to a card, heal 3 damage from a card, or draw a card and then discard a card. If you control three or more cards of the same type, you may choose two instead. This effect cannot be copied, countered or redirected by any other card, and it ends when this card leaves play.'
const ODD = [
  'Say "stop", and the next card, if any, is ignored.',
  'Line one\nLine two\nLine three',
  'Çok güçlü: ğüşıöç İĞÜŞÖÇ karakterleri doğru görünmeli.',
  'Burns bright \u{1F525} then fades \u{2728}.',
  'Braces inside a cell are shown as typed: {{unknown}}.',
  'Averyveryveryverylongwordwithoutanyspacesthatcannotpossiblyfitononelineofthecard',
]

function rng(seed) {
  let s = seed >>> 0
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32 }
}

const esc = (v) => (/[",\n\r]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v))

export function makeDeck(count = 90, seed = 7) {
  const r = rng(seed)
  const pick = (a) => a[Math.floor(r() * a.length)]
  const rows = []
  const used = new Set()
  for (let i = 0; i < count; i++) {
    // 18 x 15 = 270 distinct names; past that, add a number so the loop always ends.
    let name = `${pick(PREFIX)} ${pick(NOUN)}`
    for (let n = 2; used.has(name); n++) name = `${pick(PREFIX)} ${pick(NOUN)}${i >= PREFIX.length * NOUN.length ? ` ${n + i}` : ''}`
    used.add(name)
    let text
    const k = i % 10
    if (k === 0) text = LONG
    else if (k === 1) text = ODD[(i / 10 | 0) % ODD.length]
    else if (k === 2) text = ''
    else if (k < 6) text = pick(MEDIUM)
    else text = pick(SHORT)
    let qty = String(1 + Math.floor(r() * 3))
    if (i === 11) qty = ''
    if (i === 23) qty = '0'
    if (i === 37) qty = 'abc'
    rows.push([name, TYPES[i % TYPES.length], String(1 + Math.floor(r() * 7)), String(Math.floor(r() * 10)), text, qty])
  }
  return { columns: ['name', 'type', 'cost', 'power', 'text', 'qty'], rows }
}

export function toCsv({ columns, rows }) {
  return [columns, ...rows].map((r) => r.map(esc).join(',')).join('\n') + '\n'
}

const isCli = typeof process !== 'undefined' && String(process.argv?.[1] || '').replace(/\\/g, '/').endsWith('/make-deck.mjs')
if (isCli) {
  process.stdout.write(toCsv(makeDeck(Number(process.argv[2]) || 90)))
}

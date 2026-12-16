// Finished example decks (table, design, rules and back) to start from.
// Names and descriptions are text keys in i18n.js. The card content itself stays as written.
import { blankProject, makeLayer, newId, sampleProject } from './model.js'

const table = (p, columns, rows) => {
  p.data.columns = columns
  p.data.rows = rows.map((r) => Object.fromEntries(columns.map((c, i) => [c, r[i] ?? ''])))
}

// Small word cards: the word, its meaning and a hint, with one colour per topic.
function flashcards() {
  const p = blankProject()
  p.name = 'Flashcards sample'
  Object.assign(p.settings, { size: 'mini', w: 41, h: 63, bleed: 2.5, nameColumn: 'word' })
  table(p, ['word', 'meaning', 'hint', 'topic'], [
    ['elma', 'apple', 'A round fruit, red or green.', 'Food'],
    ['ekmek', 'bread', 'Baked from flour and eaten with most meals.', 'Food'],
    ['peynir', 'cheese', 'Made from milk, often eaten at breakfast.', 'Food'],
    ['bilet', 'ticket', 'You need one to board a bus, train or plane.', 'Travel'],
    ['yol', 'road', 'Cars and people use it to get somewhere.', 'Travel'],
    ['harita', 'map', 'It shows where places are.', 'Travel'],
    ['havaalanı', 'airport', 'Planes take off and land here.', 'Travel'],
    ['kapı', 'door', 'Open it to go in or out.', 'Home'],
    ['pencere', 'window', 'Glass in a wall that lets light in.', 'Home'],
    ['yastık', 'pillow', 'Soft, and you rest your head on it.', 'Home'],
    ['anahtar', 'key', 'It opens a lock.', 'Home'],
    ['masa', 'table', 'Flat top on legs, for meals and work.', 'Home'],
  ])
  p.front.bg = '#f4f3ef'
  const frame = makeLayer('rect', { name: 'Frame', x: 2, y: 2, w: 37, h: 59, fill: '#ffffff', stroke: '#c9c8c4', strokeW: 0.3, radius: 2.5 })
  const band = makeLayer('rect', { name: 'Topic band', x: 5, y: 5, w: 31, h: 2, fill: '#8a8a8e', radius: 1 })
  const topic = makeLayer('text', { name: 'Topic', x: 5, y: 8.5, w: 31, h: 4, text: '{{topic}}', font: 'sans', size: 6, color: '#6c6c70', valign: 'middle' })
  const word = makeLayer('text', { name: 'Word', x: 4, y: 16, w: 33, h: 15, text: '{{word}}', font: 'serif', size: 17, bold: true, color: '#1b1b1d', align: 'center', valign: 'middle' })
  const rule = makeLayer('rect', { name: 'Divider', x: 15, y: 33, w: 11, h: 0.3, fill: '#c9c8c4', radius: 0 })
  const meaning = makeLayer('text', { name: 'Meaning', x: 4, y: 36, w: 33, h: 9, text: '{{meaning}}', font: 'sans', size: 10, color: '#3b3b3f', align: 'center', valign: 'middle' })
  const hint = makeLayer('text', { name: 'Hint', x: 5, y: 47, w: 31, h: 11, text: '{{hint}}', font: 'sans', size: 6.5, italic: true, color: '#6c6c70', align: 'center' })
  p.front.layers = [frame, band, topic, word, rule, meaning, hint]
  const colours = { Food: '#e4572e', Travel: '#2f7fd0', Home: '#4f8a3a' }
  p.rules = Object.entries(colours).map(([value, newValue]) => ({ id: newId('r'), column: 'topic', op: 'eq', value, layerId: band.id, prop: 'fill', newValue }))
  p.back.bg = '#1b1b1d'
  p.back.layers = [
    makeLayer('rect', { name: 'Border', x: 4, y: 4, w: 33, h: 55, fill: 'transparent', stroke: '#fafaf9', strokeW: 0.4, radius: 2.5 }),
    makeLayer('text', { name: 'Title', x: 6, y: 26, w: 29, h: 11, text: 'Flashcards', font: 'serif', size: 9, bold: true, color: '#fafaf9', align: 'center', valign: 'middle' }),
  ]
  return p
}

// Tarot-size event cards: a number, a kind, a big title and an effect. The kind sets the colour.
function questCards() {
  const p = blankProject()
  p.name = 'Quest cards sample'
  Object.assign(p.settings, { size: 'tarot', w: 70, h: 120, bleed: 3, nameColumn: 'title' })
  table(p, ['number', 'title', 'kind', 'effect', 'flavor'], [
    ['1', 'The Hidden Door', 'Boon', 'Find a secret passage. Skip the next Trial you draw.', 'Someone left it unlocked.'],
    ['2', 'Rope Bridge', 'Trial', 'Roll to cross. On a miss, lose one supply.', 'It held yesterday.'],
    ['3', 'Strange Fog', 'Twist', 'Swap the positions of two travellers.', 'Nobody can say who moved first.'],
    ['4', 'Friendly Ferryman', 'Boon', 'Move your party two spaces for free.', 'He asks for nothing but a story.'],
    ['5', 'Collapsed Tunnel', 'Trial', 'Spend two supplies to dig through, or go back one space.', 'The map did not mention this.'],
    ['6', 'Whispering Well', 'Twist', 'Look at the top three Quest cards and put them back in any order.', 'It knows what comes next.'],
    ['7', 'Market Day', 'Boon', 'Trade one supply for two.', 'Everything is cheaper at noon.'],
    ['8', 'Wolves at Dusk', 'Trial', 'Each traveller loses one supply or one turn.', 'The howling is closer than it sounds.'],
    ['9', 'Mirror Pool', 'Twist', 'Copy the effect of the last card played.', 'Your reflection moves a little late.'],
    ['10', 'The Long Rest', 'Boon', 'Every traveller recovers fully. End your turn.', 'Even the road needs a pause.'],
  ])
  p.front.bg = '#18181b'
  const kind = '#8a8a8e'
  const frame = makeLayer('rect', { name: 'Frame', x: 3, y: 3, w: 64, h: 114, fill: '#222226', stroke: kind, strokeW: 0.8, radius: 3 })
  const badge = makeLayer('ellipse', { name: 'Number badge', x: 7, y: 7, w: 12, h: 12, fill: kind, strokeW: 0 })
  const num = makeLayer('text', { name: 'Number', x: 7, y: 7, w: 12, h: 12, text: '{{number}}', font: 'serif', size: 12, bold: true, color: '#18181b', align: 'center', valign: 'middle' })
  const kindText = makeLayer('text', { name: 'Kind', x: 22, y: 7, w: 41, h: 12, text: '{{kind}}', font: 'sans', size: 8, bold: true, color: kind, align: 'right', valign: 'middle' })
  const divider = makeLayer('rect', { name: 'Divider', x: 7, y: 23, w: 56, h: 0.5, fill: kind, radius: 0 })
  const title = makeLayer('text', { name: 'Title', x: 7, y: 27, w: 56, h: 26, text: '{{title}}', font: 'fantasy', size: 19, bold: true, color: '#fafaf9', align: 'center', valign: 'middle', lineHeight: 1.15 })
  const ring = makeLayer('ellipse', { name: 'Ring', x: 25, y: 57, w: 20, h: 20, fill: 'transparent', stroke: kind, strokeW: 1.2 })
  const core = makeLayer('ellipse', { name: 'Core', x: 31, y: 63, w: 8, h: 8, fill: kind, strokeW: 0 })
  const effect = makeLayer('text', { name: 'Effect', x: 8, y: 81, w: 54, h: 22, text: '{{effect}}', font: 'serif', size: 10, color: '#fafaf9', align: 'center', valign: 'middle', lineHeight: 1.3 })
  const flavor = makeLayer('text', { name: 'Flavor', x: 8, y: 104, w: 54, h: 9, text: '{{flavor}}', font: 'serif', size: 7, italic: true, color: '#9b9ba2', align: 'center', valign: 'middle' })
  p.front.layers = [frame, badge, num, kindText, divider, title, ring, core, effect, flavor]
  const colours = { Boon: '#4fae7b', Trial: '#e4572e', Twist: '#a77be0' }
  const targets = [[frame, 'stroke'], [badge, 'fill'], [divider, 'fill'], [ring, 'stroke'], [core, 'fill'], [kindText, 'color']]
  p.rules = Object.entries(colours).flatMap(([value, newValue]) =>
    targets.map(([layer, prop]) => ({ id: newId('r'), column: 'kind', op: 'eq', value, layerId: layer.id, prop, newValue })))
  p.back.bg = '#18181b'
  p.back.layers = [
    makeLayer('rect', { name: 'Border', x: 4, y: 4, w: 62, h: 112, fill: 'transparent', stroke: '#8a8a8e', strokeW: 0.6, radius: 3 }),
    makeLayer('ellipse', { name: 'Ring', x: 20, y: 40, w: 30, h: 30, fill: 'transparent', stroke: '#8a8a8e', strokeW: 1 }),
    makeLayer('text', { name: 'Title', x: 10, y: 76, w: 50, h: 10, text: 'QUEST', font: 'fantasy', size: 14, bold: true, color: '#fafaf9', align: 'center', valign: 'middle' }),
  ]
  return p
}

export const EXAMPLES = [
  { id: 'elements', name: 'ex_elements', desc: 'ex_elements_desc', build: sampleProject },
  { id: 'flash', name: 'ex_flash', desc: 'ex_flash_desc', build: flashcards },
  { id: 'quest', name: 'ex_quest', desc: 'ex_quest_desc', build: questCards },
]

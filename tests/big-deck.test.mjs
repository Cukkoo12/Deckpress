// A realistic 90-row deck (long and odd text, quotes, line breaks, Turkish letters,
// emoji, blank and invalid quantities) goes through parsing and every export.
import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { setupDom } from './setup-dom.mjs'
import { makeDeck, toCsv } from './fixtures/make-deck.mjs'

after(() => { setTimeout(() => process.exit(process.exitCode || 0), 50) })
setupDom()
const { sampleProject, expandRows } = await import('../src/model.js')
const { parseDelimited } = await import('../src/data.js')
const { exportPdf, exportPngZip, exportTts, pdfLayout } = await import('../src/export.js')
const { PDFDocument } = await import('pdf-lib')
const JSZip = (await import('jszip')).default

const deck = makeDeck(90, 7)
const norm = (s) => String(s).replace(/\r\n/g, '\n')

// Independent copy of the quantity rule: blank or invalid counts as 1, 0 skips the card.
const expectedCards = deck.rows.reduce((sum, r) => {
  const n = parseInt(r[5], 10)
  return sum + (Number.isFinite(n) ? Math.max(0, Math.min(n, 500)) : 1)
}, 0)

function projectFromDeck() {
  const p = sampleProject()
  const table = parseDelimited(toCsv(deck))
  p.data = table
  p.settings.qtyColumn = 'qty'
  p.settings.nameColumn = 'name'
  return p
}

test('deck generator makes unique names for any size', () => {
  for (const n of [90, 300, 1000]) {
    const d = makeDeck(n, 11)
    assert.equal(d.rows.length, n)
    assert.equal(new Set(d.rows.map((r) => r[0])).size, n)
  }
})

test('CSV with quotes, line breaks and Turkish letters reads back cell for cell', () => {
  const csv = toCsv(deck)
  for (const text of [csv, csv.replace(/\n/g, '\r\n'), `﻿${csv}`]) {
    const t = parseDelimited(text)
    assert.deepEqual(t.columns, deck.columns)
    assert.equal(t.rows.length, 90)
    t.rows.forEach((row, i) => deck.columns.forEach((c, k) => assert.equal(norm(row[c]), deck.rows[i][k], `row ${i + 1} ${c}`)))
  }
})

test('quantities expand to the right number of cards', () => {
  const p = projectFromDeck()
  assert.equal(expandRows(p).length, expectedCards)
  assert.equal(expandRows(p).filter((c) => c.row.name === deck.rows[23][0]).length, 0, 'quantity 0 prints nothing')
  assert.equal(expandRows(p).filter((c) => c.row.name === deck.rows[37][0]).length, 1, 'invalid quantity counts as 1')
})

test('PDF, PNG zip and TTS sheets add up for the whole deck', async () => {
  const p = projectFromDeck()
  const cards = expectedCards
  const opts = { page: 'a4', bleed: true, cropMarks: true, backs: true, gap: 0, dpi: 72 }

  const perPage = pdfLayout(p, opts).perPage
  const pdf = await PDFDocument.load(Buffer.from(await (await exportPdf(p, opts)).arrayBuffer()))
  assert.equal(pdf.getPageCount(), Math.ceil(cards / perPage) * 2)

  const png = await JSZip.loadAsync(await (await exportPngZip(p, { dpi: 72 })).arrayBuffer())
  const names = Object.keys(png.files)
  assert.equal(names.length, 90 + 1, 'one image per row plus the back')
  assert.equal(new Set(names).size, names.length, 'file names are unique')

  const tts = await JSZip.loadAsync(await (await exportTts(p)).arrayBuffer())
  const notes = await tts.file('tabletop-simulator.txt').async('string')
  const total = [...notes.matchAll(/number (\d+)/g)].reduce((s, m) => s + Number(m[1]), 0)
  assert.equal(total, cards, 'sheets hold every card')
  assert.ok([...notes.matchAll(/number (\d+)/g)].every((m) => Number(m[1]) <= 69))
})

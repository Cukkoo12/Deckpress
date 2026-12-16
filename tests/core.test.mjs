import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { writeFileSync, mkdirSync } from 'node:fs'
import { setupDom } from './setup-dom.mjs'

setupDom()
const { sampleProject, fillTemplate, expandRows, resolveLayers, normalizeProject, blankProject } = await import('../src/model.js')
const { parseDelimited } = await import('../src/data.js')
const { renderCard, layoutText, loadImages } = await import('../src/render.js')
const { exportPdf, exportPngZip, exportTts, pdfLayout } = await import('../src/export.js')
const { PDFDocument } = await import('pdf-lib')
const JSZip = (await import('jszip')).default

// native canvas can crash V8 during process teardown; exit explicitly once tests finish
after(() => { setTimeout(() => process.exit(process.exitCode || 0), 50) })

const OUT = new URL('./out/', import.meta.url)
mkdirSync(OUT, { recursive: true })

test('template fields fill from the row, case-insensitively', () => {
  assert.equal(fillTemplate('{{name}} ({{ Cost }})', { name: 'Fox', cost: '2' }), 'Fox (2)')
  assert.equal(fillTemplate('{{missing}}!', { name: 'x' }), '!')
})

test('rules change the right layer only on matching cards', () => {
  const p = sampleProject()
  const fire = p.data.rows.find((r) => r.type === 'Fire')
  const water = p.data.rows.find((r) => r.type === 'Water')
  const gemId = p.rules[0].layerId
  const gem = (row) => resolveLayers(p.front, p.rules, row).find((l) => l.id === gemId)
  assert.equal(gem(fire).fill, '#e4572e')
  assert.equal(gem(water).fill, '#2f7fd0')
  assert.equal(p.front.layers.find((l) => l.id === gemId).fill, '#8a8a8a', 'template itself untouched')
})

test('quantity column expands cards', () => {
  const p = sampleProject()
  assert.equal(expandRows(p).length, 16)
  p.settings.qtyColumn = ''
  assert.equal(expandRows(p).length, 9)
})

test('pasted cells and CSV both parse, with unique headers', () => {
  const t1 = parseDelimited('name\tcost\nFox\t1\nOwl\t2\n')
  assert.deepEqual(t1.columns, ['name', 'cost'])
  assert.equal(t1.rows[1].name, 'Owl')
  const t2 = parseDelimited('﻿name,name,text\n"A, b",x,"line1\nline2"\n,,\n')
  assert.deepEqual(t2.columns, ['name', 'name_2', 'text'])
  assert.equal(t2.rows.length, 1)
  assert.equal(t2.rows[0].name, 'A, b')
  assert.equal(t2.rows[0].text, 'line1\nline2')
})

test('long text shrinks to fit its box', () => {
  const c = document.createElement('canvas')
  c.width = 100; c.height = 100
  const ctx = c.getContext('2d')
  const layer = { w: 30, h: 10, size: 14, font: 'sans', autofit: true, lineHeight: 1.2 }
  const long = 'This is a very long rules text that will never fit at fourteen points in this tiny box.'
  const { lines, px } = layoutText(ctx, long, layer, 10)
  assert.ok(px < 14 * (25.4 / 72) * 10, 'font got smaller')
  assert.ok(lines.length * px * 1.2 <= 100 + 1, 'fits the box height')
})

test('renders the sample card (front and back) to PNG', async () => {
  const p = sampleProject()
  const images = await loadImages(p.images)
  assert.equal(images.size, 3)
  for (const side of ['front', 'back']) {
    const c = document.createElement('canvas')
    renderCard(c, { project: p, side, row: p.data.rows[3], scale: 8, withBleed: true, images })
    assert.equal(c.width, Math.round((63.5 + 6) * 8))
    c.toBlob(async (b) => writeFileSync(new URL(`sample-${side}.png`, OUT), Buffer.from(await b.arrayBuffer())))
  }
})

test('page layout: 9 poker cards on A4 without bleed, 8 with bleed', () => {
  assert.equal(pdfLayout(sampleProject(), { page: 'a4', bleed: false, gap: 0 }).perPage, 9)
  assert.equal(pdfLayout(sampleProject(), { page: 'a4', bleed: true, gap: 0 }).perPage, 8)
  const big = blankProject()
  big.settings.w = 250; big.settings.h = 300
  assert.equal(pdfLayout(big, { page: 'a4', bleed: true }).perPage, 0)
})

test('PDF export: pages, backs and progress', async () => {
  const p = sampleProject()
  let last = 0
  const blob = await exportPdf(p, { page: 'a4', bleed: true, cropMarks: true, backs: true, gap: 0, dpi: 150 }, (d) => { last = d })
  const buf = Buffer.from(await blob.arrayBuffer())
  writeFileSync(new URL('sample.pdf', OUT), buf)
  const doc = await PDFDocument.load(buf)
  assert.equal(doc.getPageCount(), 4, '16 cards = 2 front pages + 2 back pages')
  assert.equal(last, 32)
})

test('PNG zip has one file per card plus the back', async () => {
  const p = sampleProject()
  const zip = await JSZip.loadAsync(await (await exportPngZip(p, { dpi: 150 })).arrayBuffer())
  const names = Object.keys(zip.files)
  assert.equal(names.length, 10)
  assert.ok(names.includes('001_Ember_Fox.png'))
  assert.ok(names.includes('back.png'))
})

test('Tabletop Simulator sheets: 69 per sheet, hidden slot, notes', async () => {
  const p = sampleProject()
  p.data.rows = Array.from({ length: 80 }, (_, i) => ({ ...p.data.rows[i % 9], name: `Card ${i}` }))
  p.settings.qtyColumn = ''
  const zip = await JSZip.loadAsync(await (await exportTts(p)).arrayBuffer())
  assert.deepEqual(Object.keys(zip.files).sort(), ['back.png', 'deck_1.png', 'deck_2.png', 'tabletop-simulator.txt'])
  const notes = await zip.file('tabletop-simulator.txt').async('string')
  assert.match(notes, /deck_1\.png: width 10, height 7, number 69/)
  assert.match(notes, /deck_2\.png: width 10, height 2, number 11/)
  writeFileSync(new URL('tts-deck_1.png', OUT), await zip.file('deck_1.png').async('nodebuffer'))
})

test('project files round-trip and reject junk', () => {
  const p = sampleProject()
  const back = normalizeProject(JSON.parse(JSON.stringify(p)))
  assert.equal(back.front.layers.length, p.front.layers.length)
  assert.throws(() => normalizeProject({ hello: 1 }))
  const bad = normalizeProject({ ...p, images: { a: 'javascript:alert(1)', b: 'data:image/png;base64,AAAA' } })
  assert.deepEqual(Object.keys(bad.images), ['b'])
})

// Every ready-made example must be a sound project: all fields exist, every rule points at
// a real layer, every card draws, and no text is squeezed too small or spills out of its box.
import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { setupDom } from './setup-dom.mjs'

after(() => { setTimeout(() => process.exit(process.exitCode || 0), 50) })
setupDom()
const { EXAMPLES } = await import('../src/examples.js')
const { normalizeProject, expandRows } = await import('../src/model.js')
const { renderCard, layoutText, loadImages } = await import('../src/render.js')
const { DICTS } = await import('../src/i18n.js')

const PT = 25.4 / 72
const fieldsIn = (s) => [...String(s || '').matchAll(/\{\{\s*([^}]+?)\s*\}\}/g)].map((m) => m[1])

for (const ex of EXAMPLES) {
  test(`example "${ex.id}": fields, rules and names are consistent`, () => {
    const p = normalizeProject(JSON.parse(JSON.stringify(ex.build())))
    const cols = new Set(p.data.columns)
    assert.ok(p.data.rows.length >= 8, 'enough rows to show the idea')
    for (const row of p.data.rows) assert.deepEqual(Object.keys(row), p.data.columns)
    for (const side of [p.front, p.back]) {
      for (const l of side.layers) for (const f of [...fieldsIn(l.text), ...fieldsIn(l.src)]) assert.ok(cols.has(f), `${l.name}: unknown field ${f}`)
    }
    const ids = new Set(p.front.layers.map((l) => l.id))
    for (const r of p.rules) {
      assert.ok(ids.has(r.layerId), 'rule points at a front layer')
      assert.ok(cols.has(r.column), `rule column ${r.column}`)
    }
    if (p.settings.nameColumn) assert.ok(cols.has(p.settings.nameColumn))
    assert.ok(expandRows(p).length >= p.data.rows.length)
    for (const lang of ['en', 'tr']) {
      assert.ok(DICTS[lang][ex.name] && DICTS[lang][ex.desc], `${lang} text for ${ex.id}`)
    }
  })

  test(`example "${ex.id}": every card draws and its text stays readable`, async () => {
    const p = normalizeProject(JSON.parse(JSON.stringify(ex.build())))
    const images = await loadImages(p.images)
    const scale = 10
    const canvas = document.createElement('canvas')
    for (const row of p.data.rows) {
      renderCard(canvas, { project: p, side: 'front', row, scale, images, withBleed: true })
      assert.ok(canvas.width > 0)
      const ctx = canvas.getContext('2d')
      for (const l of p.front.layers.filter((x) => x.type === 'text')) {
        const text = String(l.text).replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, k) => row[k] ?? '')
        if (!text) continue
        const { lines, px } = layoutText(ctx, text, l, scale)
        assert.ok(px / scale / PT >= 5, `${row[p.data.columns[0]]} / ${l.name}: text shrank to ${(px / scale / PT).toFixed(1)} pt`)
        assert.ok(lines.length * px * (l.lineHeight || 1.2) <= l.h * scale + 1, `${row[p.data.columns[0]]} / ${l.name}: text spills out of its box`)
      }
    }
    renderCard(canvas, { project: p, side: 'back', row: p.data.rows[0], scale, images })
    assert.ok(canvas.width > 0)
  })
}

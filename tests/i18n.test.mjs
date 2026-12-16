// English and Turkish text stay in step: same keys, no blanks, same {placeholders},
// and every text key used in the code exists.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { DICTS, makeT } from '../src/i18n.js'

const { en, tr } = DICTS
const holes = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',')

test('both languages have the same keys (English may add "_one" forms for 1)', () => {
  const trKeys = Object.keys(tr)
  const enKeys = Object.keys(en).filter((k) => !k.endsWith('_one'))
  assert.deepEqual(enKeys.filter((k) => !(k in tr)), [], 'in English but not Turkish')
  assert.deepEqual(trKeys.filter((k) => !(k in en)), [], 'in Turkish but not English')
})

test('no empty text, and placeholders match between languages', () => {
  for (const [lang, d] of Object.entries(DICTS)) for (const [k, v] of Object.entries(d)) assert.ok(String(v).trim(), `${lang}.${k} is empty`)
  for (const k of Object.keys(tr)) assert.equal(holes(tr[k]), holes(en[k]), `placeholders differ in "${k}"`)
  // a singular form may drop the count, but must not invent placeholders
  for (const k of Object.keys(en).filter((x) => x.endsWith('_one'))) {
    const base = holes(en[k.replace(/_one$/, '')]).split(',')
    for (const h of holes(en[k]).split(',').filter(Boolean)) assert.ok(base.includes(h), `${k}: unknown {${h}}`)
  }
})

test('singular forms read right for one row, card or page', () => {
  const t = makeT('en')
  assert.equal(t('rows_count', { n: 1 }), '1 row')
  assert.equal(t('rows_count', { n: 3 }), '3 rows')
  assert.equal(t('cards_count', { n: 1 }), '1 card')
  assert.equal(t('layout_info', { per: 8, pages: 1 }), '8 cards per page, 1 page')
  assert.equal(t('layout_info', { per: 8, pages: 2 }), '8 cards per page, 2 pages')
  assert.equal(makeT('tr')('rows_count', { n: 1 }), '1 satır')
})

test('every text key used in the code exists in both languages', () => {
  const files = []
  const walk = (dir) => { for (const f of readdirSync(dir)) { const p = join(dir, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(jsx?|mjs)$/.test(f)) files.push(p) } }
  walk('src')
  const used = new Set()
  for (const f of files) for (const m of readFileSync(f, 'utf8').matchAll(/\bt\(\s*['"]([a-z0-9_]+)['"]/g)) used.add(m[1])
  // keys built from a prefix, e.g. t(`tab_${name}`)
  for (const name of ['data', 'design', 'cards', 'export']) used.add(`tab_${name}`)
  for (const ty of ['text', 'image', 'rect', 'ellipse']) used.add(`add_${ty}`)
  for (const th of ['system', 'light', 'dark']) used.add(`theme_${th}`)
  for (const op of ['eq', 'neq', 'contains', 'empty', 'notempty']) used.add(`op_${op}`)
  for (const pr of ['fill', 'stroke', 'color', 'text', 'hidden', 'src']) used.add(`prop_${pr}`)
  const missing = [...used].filter((k) => !(k in en) || !(k in tr))
  assert.deepEqual(missing, [], 'used but missing')
})

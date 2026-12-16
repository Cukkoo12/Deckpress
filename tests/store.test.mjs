// Saving in the browser: the localStorage fallback and picking up work saved by older versions.
// (jsdom has no IndexedDB, so this is the path a browser without IndexedDB takes. The real
// IndexedDB path is checked in Chrome by `npm run check:offline`.)
import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { setupDom } from './setup-dom.mjs'

after(() => { setTimeout(() => process.exit(process.exitCode || 0), 50) })
setupDom()
const { loadStored, saveStored } = await import('../src/store.js')
const { sampleProject, normalizeProject } = await import('../src/model.js')

test('nothing saved yet gives null', async () => {
  localStorage.clear()
  assert.equal(await loadStored(), null)
})

test('a saved project comes back the same, including images', async () => {
  localStorage.clear()
  const p = sampleProject()
  p.name = 'Round trip'
  assert.equal(await saveStored(p), 'localstorage')
  const back = normalizeProject(await loadStored())
  assert.equal(back.name, 'Round trip')
  assert.equal(back.data.rows.length, p.data.rows.length)
  assert.deepEqual(Object.keys(back.images), Object.keys(p.images))
})

test('work saved by an older version is still found', async () => {
  localStorage.clear()
  const p = sampleProject()
  p.name = 'Old save'
  localStorage.setItem('deckpress.project.v1', JSON.stringify(p))
  assert.equal((await loadStored()).name, 'Old save')
})

test('broken saved data is ignored instead of crashing', async () => {
  localStorage.clear()
  localStorage.setItem('deckpress.project.v1', '{not json')
  assert.equal(await loadStored(), null)
})

test('a full browser reports the failure so the page can warn', async () => {
  localStorage.clear()
  const proto = Object.getPrototypeOf(localStorage)
  const real = proto.setItem
  proto.setItem = () => { throw new Error('QuotaExceededError: full') }
  try {
    await assert.rejects(() => saveStored(sampleProject()), /full|Quota/)
  } finally { proto.setItem = real }
})

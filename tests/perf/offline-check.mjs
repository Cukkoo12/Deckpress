// Checks the real browser behaviour of the production build in headless Chrome:
//   1. a big deck with a picture on every card (about 11 MB, more than localStorage
//      can hold) is kept across a page reload,
//   2. the service worker installs and the app opens with the network switched off,
//      with the saved deck and the card fonts still there.
//
//   npm run build
//   npm run check:offline
//
// Env: CHROME=path to chrome/edge. Needs internet once (to load the web fonts).
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createCanvas } from '@napi-rs/canvas'
import { makeDeck } from '../fixtures/make-deck.mjs'
import { sampleProject } from '../../src/model.js'

const APP_PORT = 4173
const CDP_PORT = 9334
const APP = `http://localhost:${APP_PORT}/`
const chrome = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean).find((p) => existsSync(p))
if (!chrome) { console.error('No Chrome or Edge found. Set CHROME=path.'); process.exit(1) }
if (!existsSync('dist/index.html')) { console.error('Run `npm run build` first.'); process.exit(1) }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const procs = []
const profile = mkdtempSync(join(tmpdir(), 'deckpress-offline-'))
const cleanup = () => { for (const p of procs) { try { p.kill() } catch { /* gone */ } } setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }) } catch { /* busy */ } }, 1500) }
process.on('exit', cleanup)

// ---- the big project, made here and handed to the page as a file -----------
function bigProject(rows) {
  const d = makeDeck(rows, 5)
  const p = sampleProject()
  p.name = 'Big art deck'
  p.data = { columns: d.columns, rows: d.rows.map((r) => Object.fromEntries(d.columns.map((c, i) => [c, r[i]]))) }
  p.front.layers.find((l) => l.type === 'image').src = '{{name}}'
  const c = createCanvas(700, 520)
  const g = c.getContext('2d')
  p.images = {}
  for (const row of p.data.rows) {
    g.fillStyle = `hsl(${Math.random() * 360},60%,40%)`; g.fillRect(0, 0, 700, 520)
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${Math.random() * 255 | 0},${Math.random() * 255 | 0},${Math.random() * 255 | 0},.5)`; g.fillRect(Math.random() * 700, Math.random() * 520, 6, 6) }
    p.images[`${row.name}.jpg`] = `data:image/jpeg;base64,${c.toBuffer('image/jpeg', 85).toString('base64')}`
  }
  return JSON.stringify(p)
}

// ---- servers and browser ------------------------------------------------------
const preview = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(APP_PORT), '--strictPort'], { stdio: 'ignore' })
procs.push(preview)
for (let i = 0; i < 60; i++) { try { if ((await fetch(APP)).ok) break } catch { /* not up */ } await sleep(250) }

procs.push(spawn(chrome, ['--headless=new', `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${profile}`, '--window-size=1280,800', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' }))
let wsUrl
for (let i = 0; i < 60 && !wsUrl; i++) {
  try { wsUrl = (await (await fetch(`http://127.0.0.1:${CDP_PORT}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch { /* not up */ }
  await sleep(250)
}
if (!wsUrl) { console.error('Chrome did not start'); process.exit(1) }
const ws = new WebSocket(wsUrl)
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
let id = 0
const pending = new Map()
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id) } }
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })) })
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, timeout: 120000 })
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'page error')
  return r.result.result.value
}
const goto = async (url) => { await send('Page.navigate', { url }); await sleep(1800) }

const results = []
const check = (name, ok, detail = '') => { results.push({ check: name, result: ok ? 'PASS' : 'FAIL', detail }); return ok }

await send('Page.enable'); await send('Network.enable')

// 1. First visit: service worker installs, fonts load.
await goto(APP)
const sw = await ev(`(async () => {
  await navigator.serviceWorker.ready
  for (let i = 0; i < 100 && !navigator.serviceWorker.controller; i++) { if (i === 20) location.reload(); await new Promise(r => setTimeout(r, 100)) }
  return { active: !!(await navigator.serviceWorker.getRegistration())?.active, caches: await caches.keys() }
})()`).catch(() => null)
check('service worker installs and caches the app', !!sw?.active && sw.caches.some((k) => k.startsWith('deckpress-app-')), JSON.stringify(sw?.caches))
await goto(APP) // now controlled by the worker; also makes the page request its fonts
await sleep(2500)
const fonts = await ev(`caches.has('deckpress-fonts').then(async (h) => h ? (await (await caches.open('deckpress-fonts')).keys()).length : 0)`)
check('web fonts are cached for offline cards', fonts > 0, `${fonts} font requests saved`)

// 2. Open a big project from a file and see it persist across reload.
const json = bigProject(90)
await ev(`window.__bigJson = ${JSON.stringify(json)}; 'ok'`)
const opened = await ev(`(async () => {
  const f = new File([window.__bigJson], 'big.deck.json', { type: 'application/json' })
  const dt = new DataTransfer(); dt.items.add(f)
  const inp = document.querySelector('input[type=file][accept*=json]')
  inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }))
  for (let i = 0; i < 100 && document.querySelector('.deckname').value !== 'Big art deck'; i++) await new Promise(r => setTimeout(r, 100))
  await new Promise(r => setTimeout(r, 2500))
  return { name: document.querySelector('.deckname').value, warning: !!document.querySelector('.banner') }
})()`)
check('big project opens from a file', opened.name === 'Big art deck')
check('no "could not save" warning for an ~11 MB deck', !opened.warning)
const stored = await ev(`new Promise((res) => { const r = indexedDB.open('deckpress'); r.onsuccess = () => { const g = r.result.transaction('kv').objectStore('kv').get('project'); g.onsuccess = () => res(g.result ? { name: g.result.name, rows: g.result.data.rows.length, images: Object.keys(g.result.images).length } : null); g.onerror = () => res(null) }; r.onerror = () => res(null) })`)
check('IndexedDB holds the project', stored?.rows === 90 && stored?.images === 90, JSON.stringify(stored))
check('localStorage is not used for the project', (await ev(`localStorage.getItem('deckpress.project.v1')`)) === null)

await goto(APP)
const afterReload = await ev(`(async () => { await new Promise(r => setTimeout(r, 800)); return { name: document.querySelector('.deckname')?.value, h2: document.querySelector('.panel h2')?.textContent } })()`)
check('deck is still there after a reload', afterReload.name === 'Big art deck' && /90/.test(afterReload.h2 || ''), JSON.stringify(afterReload))

// 3. Network off and the browser's own HTTP cache off, so only our service worker can answer.
await send('Network.setCacheDisabled', { cacheDisabled: true })
await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 })
await goto(APP)
await sleep(1500)
const offline = await ev(`(async () => ({
  online: navigator.onLine,
  brand: document.querySelector('.brand b')?.textContent,
  name: document.querySelector('.deckname')?.value,
  h2: document.querySelector('.panel h2')?.textContent,
  fontsLoaded: [...document.fonts].filter((f) => f.status === 'loaded').length,
}))()`)
check('app opens with the network off', offline.online === false && offline.brand === 'Deckpress', JSON.stringify(offline))
check('saved deck opens offline', offline.name === 'Big art deck' && /90/.test(offline.h2 || ''))
check('card fonts still load offline', offline.fontsLoaded > 0, `${offline.fontsLoaded} font faces loaded`)
const tab = await ev(`(async () => { location.hash = '#cards'; await new Promise(r => setTimeout(r, 1500)); return document.querySelectorAll('.thumb canvas').length })()`)
check('cards draw offline', tab >= 10, `${tab} cards drawn`)
await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })

// 4. Negative control: without the worker and its caches, going offline must fail.
//    (If this passed offline, the checks above would prove nothing.)
await goto(APP)
await ev(`(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); return 'cleared' })()`)
await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 })
await goto(APP)
const control = await ev(`document.querySelector('.brand b')?.textContent ?? null`).catch(() => null)
check('control: without the worker, offline does not open the app', control === null, String(control))
await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 })

console.table(results)
ws.close()
cleanup()
process.exitCode = results.every((r) => r.result === 'PASS') ? 0 : 1

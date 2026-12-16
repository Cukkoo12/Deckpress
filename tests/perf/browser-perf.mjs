// Measures Deckpress in a real (headless) Chrome: load a big table, open each
// tab, step through cards and run every export, then print the timings.
//
//   npm run dev            (in another terminal)
//   npm run perf -- 90 300 1000     (deck sizes; default 90 300)
//
// Env: CHROME=path to chrome/edge, URL=app address (default http://localhost:5173/)
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const URL_ = process.env.URL || 'http://localhost:5173/'
const PORT = 9333
const CANDIDATES = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean)
const chrome = CANDIDATES.find((p) => existsSync(p))
if (!chrome) { console.error('No Chrome or Edge found. Set CHROME=path.'); process.exit(1) }
const sizes = process.argv.slice(2).map(Number).filter(Boolean)
if (!sizes.length) sizes.push(90, 300)

// ---- runs inside the page ---------------------------------------------------
async function pageRun(N) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  const waitFor = async (fn, ms = 60000) => { const t = performance.now(); while (!fn()) { if (performance.now() - t > ms) return false; await sleep(10) } return true }
  const ms = (t0) => Math.round(performance.now() - t0)
  const { makeDeck, toCsv } = await import('/tests/fixtures/make-deck.mjs')
  const { exportPdf, exportPngZip, exportTts } = await import('/src/export.js')
  const { normalizeProject, expandRows } = await import('/src/model.js')
  const { PDFDocument } = await import('/node_modules/.vite/deps/pdf-lib.js')
  const JSZip = (await import('/node_modules/.vite/deps/jszip.js')).default
  const r = { rows: N }

  location.hash = '#data'; await sleep(300)
  const file = new File([toCsv(makeDeck(N, 11))], `deck-${N}.csv`, { type: 'text/csv' })
  const dt = new DataTransfer(); dt.items.add(file)
  const inp = document.querySelector('input[type=file][accept*=csv]')
  let t0 = performance.now()
  inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }))
  r.upload_ok = await waitFor(() => document.querySelector('.panel h2')?.textContent.includes(`${N} `))
  await frame(); r.upload_ms = ms(t0)

  t0 = performance.now(); location.hash = '#cards'
  await waitFor(() => document.querySelectorAll('.thumb canvas').length >= 10)
  await frame(); r.cards_tab_ms = ms(t0)

  t0 = performance.now(); location.hash = '#design'
  await waitFor(() => document.querySelector('.stage canvas'))
  await frame(); r.design_tab_ms = ms(t0)
  const next = document.querySelector('.rownav button:last-child')
  const steps = []
  for (let i = 0; i < 10; i++) { const s = performance.now(); next.click(); await frame(); steps.push(performance.now() - s) }
  r.next_card_ms = Math.round(steps.reduce((a, b) => a + b) / steps.length)

  await sleep(1500)
  const raw = localStorage.getItem('deckpress.project.v1')
  r.autosave_kb = raw ? Math.round(raw.length / 1024) : null
  r.autosave_failed = !!document.querySelector('.banner')

  const project = normalizeProject(JSON.parse(raw))
  r.cards = expandRows(project).length
  const run = async (key, fn) => {
    const s = performance.now()
    try { const blob = await fn(); r[`${key}_ms`] = ms(s); r[`${key}_mb`] = +(blob.size / 1e6).toFixed(1); return blob } catch (e) { r[`${key}_error`] = String(e?.message || e); return null }
  }
  const pdf = await run('pdf300', () => exportPdf(project, { page: 'a4', bleed: true, cropMarks: true, backs: false, gap: 0, dpi: 300 }))
  if (pdf) r.pdf_pages = (await PDFDocument.load(await pdf.arrayBuffer())).getPageCount()
  await run('pdf150_backs', () => exportPdf(project, { page: 'a4', bleed: true, cropMarks: true, backs: true, gap: 0, dpi: 150 }))
  const png = await run('png300', () => exportPngZip(project, { dpi: 300, bleed: false }))
  if (png) r.png_files = Object.keys((await JSZip.loadAsync(png)).files).length
  const tts = await run('tts', () => exportTts(project))
  if (tts) r.tts_files = Object.keys((await JSZip.loadAsync(tts)).files).length
  if (performance.memory) r.heap_mb = Math.round(performance.memory.usedJSHeapSize / 1e6)
  return r
}

// Every card has its own picture (about 150-300 KB each), like a real art deck.
async function pageImages(N) {
  const { makeDeck } = await import('/tests/fixtures/make-deck.mjs')
  const { sampleProject, expandRows, normalizeProject } = await import('/src/model.js')
  const { exportPdf, exportPngZip, exportTts } = await import('/src/export.js')
  const r = { rows: N, scenario: 'own image per card' }
  const d = makeDeck(N, 5)
  const p = sampleProject()
  p.data = { columns: d.columns, rows: d.rows.map((row) => Object.fromEntries(d.columns.map((c, i) => [c, row[i]]))) }
  p.settings.qtyColumn = 'qty'
  p.front.layers.find((l) => l.type === 'image').src = '{{name}}'
  const c = document.createElement('canvas'); c.width = 700; c.height = 520
  const g = c.getContext('2d')
  p.images = {}
  let t0 = performance.now()
  for (const row of p.data.rows) {
    const grad = g.createLinearGradient(0, 0, 700, 520)
    grad.addColorStop(0, `hsl(${Math.random() * 360},60%,45%)`); grad.addColorStop(1, `hsl(${Math.random() * 360},60%,25%)`)
    g.fillStyle = grad; g.fillRect(0, 0, 700, 520)
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${Math.random() * 255 | 0},${Math.random() * 255 | 0},${Math.random() * 255 | 0},.5)`; g.fillRect(Math.random() * 700, Math.random() * 520, 6, 6) }
    p.images[`${row.name}.jpg`] = c.toDataURL('image/jpeg', 0.85)
  }
  r.make_images_ms = Math.round(performance.now() - t0)
  const json = JSON.stringify(p)
  r.project_mb = +(json.length / 1e6).toFixed(1)
  try { localStorage.setItem('deckpress.perf.probe', json); r.autosave = 'fits'; localStorage.removeItem('deckpress.perf.probe') } catch (e) { r.autosave = `FAILS (${e.name})` }
  const q = normalizeProject(JSON.parse(json))
  r.cards = expandRows(q).length
  const run = async (key, fn) => {
    const s = performance.now()
    try { const blob = await fn(); r[`${key}_ms`] = Math.round(performance.now() - s); r[`${key}_mb`] = +(blob.size / 1e6).toFixed(1) } catch (e) { r[`${key}_error`] = String(e?.message || e) }
  }
  await run('pdf300', () => exportPdf(q, { page: 'a4', bleed: true, cropMarks: true, backs: false, gap: 0, dpi: 300 }))
  await run('png300', () => exportPngZip(q, { dpi: 300, bleed: false }))
  await run('tts', () => exportTts(q))
  if (performance.memory) r.heap_mb = Math.round(performance.memory.usedJSHeapSize / 1e6)
  return r
}

// ---- tiny CDP client --------------------------------------------------------
const profile = mkdtempSync(join(tmpdir(), 'deckpress-perf-'))
const proc = spawn(chrome, [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--window-size=1280,800', '--no-first-run', '--no-default-browser-check', '--disable-extensions', 'about:blank',
], { stdio: 'ignore' })
const cleanup = () => { try { proc.kill() } catch { /* gone */ } setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }) } catch { /* busy */ } }, 1500) }
process.on('exit', cleanup)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()
      const page = list.find((t) => t.type === 'page')
      if (page) return page.webSocketDebuggerUrl
    } catch { /* not up yet */ }
    await sleep(250)
  }
  throw new Error('Chrome did not start')
}
const ws = new WebSocket(await connect())
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
let id = 0
const pending = new Map()
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id) } }
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })) })

await send('Page.enable')
await send('Page.navigate', { url: URL_ })
await sleep(2500)
const results = []
for (const N of process.env.IMAGES ? [] : sizes) {
  await send('Page.navigate', { url: URL_ })
  await sleep(2000)
  const res = await send('Runtime.evaluate', { expression: `(${pageRun.toString()})(${N})`, awaitPromise: true, returnByValue: true, timeout: 600000 })
  results.push(res.result?.exceptionDetails ? { rows: N, error: res.result.exceptionDetails.exception?.description || 'exception' } : res.result?.result?.value)
}
if (process.env.IMAGES) {
  const withImages = []
  for (const N of sizes) {
    await send('Page.navigate', { url: URL_ })
    await sleep(2000)
    const res = await send('Runtime.evaluate', { expression: `(${pageImages.toString()})(${N})`, awaitPromise: true, returnByValue: true, timeout: 600000 })
    withImages.push(res.result?.exceptionDetails ? { rows: N, error: res.result.exceptionDetails.exception?.description || 'exception' } : res.result?.result?.value)
  }
  console.table(withImages)
} else console.table(results)
ws.close()
cleanup()

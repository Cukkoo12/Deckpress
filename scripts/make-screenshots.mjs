// Takes the README and store screenshots and draws the cover images, from the real app.
// Needs Chrome or Edge and internet (for the web fonts the cards use).
//
//   npm run screenshots
//
// The screenshots are in English, plus design-tr.png and cards-tr.png in Turkish.
// Writes docs/screenshots/*.png, docs/itch/cover-630x500.png, docs/social-preview.png and public/og-image.png.
// Env: CHROME=path to chrome/edge.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const APP_PORT = 5199
const CDP_PORT = 9335
const APP = `http://localhost:${APP_PORT}/`
const chrome = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean).find((p) => existsSync(p))
if (!chrome) { console.error('No Chrome or Edge found. Set CHROME=path.'); process.exit(1) }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const procs = []
const profile = mkdtempSync(join(tmpdir(), 'deckpress-shots-'))
const cleanup = () => { for (const p of procs) { try { p.kill() } catch { /* gone */ } } setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }) } catch { /* busy */ } }, 1500) }
process.on('exit', cleanup)

const shots = join(root, 'docs/screenshots')
const itch = join(root, 'docs/itch')
mkdirSync(shots, { recursive: true })
mkdirSync(itch, { recursive: true })

// ---- servers and browser ------------------------------------------------------
procs.push(spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), '--port', String(APP_PORT), '--strictPort'], { cwd: root, stdio: 'ignore' }))
for (let i = 0; i < 80; i++) { try { if ((await fetch(APP)).ok) break } catch { /* not up */ } await sleep(250) }
procs.push(spawn(chrome, ['--headless=new', `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${profile}`, '--lang=en-US', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' }))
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
const view = (width, height, { mobile = false, scheme = 'light' } = {}) => Promise.all([
  send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile }),
  send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] }),
])
const snap = async (file) => {
  const r = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(file, Buffer.from(r.result.data, 'base64'))
  console.log('wrote', file.replace(root, ''))
}

// A fresh profile starts with the Elements sample. Set English, a fixed theme, no first-visit tip.
await send('Page.enable')
await view(1280, 800)
await send('Page.navigate', { url: APP })
await sleep(1500)
const prepare = async (theme, lang = 'en') => {
  await ev(`localStorage.setItem('deckpress.lang','${lang}'); localStorage.setItem('deckpress.theme','${theme}'); localStorage.setItem('deckpress.welcomed','1'); 'ok'`)
  await send('Page.navigate', { url: APP })
  await sleep(1800)
}
const go = async (tab, after = '') => {
  await ev(`location.hash = '#${tab}'; new Promise(r => setTimeout(r, 400))`)
  if (after) await ev(after)
  await ev(`document.fonts.ready.then(() => new Promise(r => setTimeout(r, 1200)))`)
}
const pickLayer = `(async () => { const b = [...document.querySelectorAll('.layers .lname')].find(x => x.querySelector('span')?.textContent.trim() === 'Rules'); b?.click(); await new Promise(r => setTimeout(r, 300)) })()`

// Desktop, light
await prepare('light')
await view(1280, 800)
await go('data');   await snap(join(shots, 'data.png'))
await go('design', pickLayer); await snap(join(shots, 'design.png'))
await go('cards');  await snap(join(shots, 'cards.png'))
await go('export'); await snap(join(shots, 'export.png'))

// Desktop, dark
await prepare('dark')
await view(1280, 800, { scheme: 'dark' })
await go('design', pickLayer); await snap(join(shots, 'design-dark.png'))

// Phone, light
await prepare('light')
await view(390, 844, { mobile: true })
await go('design'); await snap(join(shots, 'mobile-design.png'))
await go('cards');  await snap(join(shots, 'mobile-cards.png'))

// Desktop in Turkish, for the Turkish part of the README
await prepare('light', 'tr')
await view(1280, 800)
await go('design', pickLayer); await snap(join(shots, 'design-tr.png'))
await go('cards');  await snap(join(shots, 'cards-tr.png'))

// Cover images, drawn with the app's own card renderer.
async function cover(w, h) {
  const run = async (W, H) => {
    const { renderCard, loadImages } = await import('/src/render.js')
    const { EXAMPLES } = await import('/src/examples.js')
    await document.fonts.ready
    for (const f of ['Inter', 'Merriweather', 'Cinzel']) for (const wt of [400, 700]) await document.fonts.load(`${wt} 20px "${f}"`)
    const wide = W / H > 1.5
    const c = document.createElement('canvas'); c.width = W; c.height = H
    const g = c.getContext('2d')
    const light = g.createRadialGradient(wide ? W * 0.76 : W / 2, wide ? H * 0.3 : H * 0.28, 0, wide ? W * 0.76 : W / 2, wide ? H * 0.3 : H * 0.28, Math.max(W, H) * 0.85)
    light.addColorStop(0, '#34343a'); light.addColorStop(1, '#141416')
    g.fillStyle = light; g.fillRect(0, 0, W, H)
    const pick = [['flash', 0, -13], ['quest', 1, 12], ['elements', 0, 0]]
    const cardH = wide ? H * 0.7 : H * 0.5
    const cx0 = wide ? W * 0.775 : W / 2
    const cy0 = wide ? H / 2 : H * 0.34
    const spread = wide ? W * 0.12 : W * 0.24
    const order = [pick[0], pick[1], pick[2]]
    for (const [i, [id, row, angle]] of order.entries()) {
      const p = EXAMPLES.find((e) => e.id === id).build()
      const images = await loadImages(p.images)
      const scale = (cardH * (id === 'flash' ? 0.8 : id === 'quest' ? 0.92 : 1)) / p.settings.h
      const tmp = document.createElement('canvas')
      renderCard(tmp, { project: p, side: 'front', row: p.data.rows[row], scale, images })
      const x = cx0 + (i === 0 ? -spread : i === 1 ? spread : 0)
      const y = cy0 + (i === 2 ? 0 : cardH * 0.03)
      g.save()
      g.translate(x, y); g.rotate((angle * Math.PI) / 180)
      g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = H * 0.05; g.shadowOffsetY = H * 0.02
      const r = 3 * scale
      g.beginPath(); g.roundRect(-tmp.width / 2, -tmp.height / 2, tmp.width, tmp.height, r); g.clip()
      g.drawImage(tmp, -tmp.width / 2, -tmp.height / 2)
      g.restore()
    }
    g.fillStyle = '#fafaf9'; g.textBaseline = 'alphabetic'
    const title = wide ? H * 0.14 : H * 0.115
    if (wide) {
      g.textAlign = 'left'
      const x = W * 0.07
      g.font = `700 ${title}px Inter`; g.fillText('Deckpress', x, H * 0.46)
      g.fillStyle = '#b4b4ba'; g.font = `400 ${H * 0.05}px Inter`
      g.fillText('Spreadsheet in, print-ready cards out.', x, H * 0.46 + H * 0.1)
      // format chips: what goes in and what comes out
      g.font = `500 ${H * 0.034}px Inter`
      let cx = x
      const cy = H * 0.46 + H * 0.17
      for (const label of ['CSV and Excel', 'PDF', 'PNG', 'Tabletop Simulator']) {
        const tw = g.measureText(label).width
        const pw = tw + H * 0.05, ph = H * 0.07
        g.fillStyle = 'rgba(255,255,255,.07)'; g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1.5
        g.beginPath(); g.roundRect(cx, cy, pw, ph, ph / 2); g.fill(); g.stroke()
        g.fillStyle = '#d6d6da'; g.textBaseline = 'middle'; g.fillText(label, cx + H * 0.025, cy + ph / 2 + 1); g.textBaseline = 'alphabetic'
        cx += pw + H * 0.02
      }
      g.fillStyle = '#8a8a8e'; g.font = `400 ${H * 0.034}px Inter`
      g.fillText('Free. Private. Works offline.', x, cy + H * 0.15)
    } else {
      g.textAlign = 'center'
      g.font = `700 ${title}px Inter`; g.fillText('Deckpress', W / 2, H * 0.84)
      g.fillStyle = '#b4b4ba'; g.font = `400 ${H * 0.04}px Inter`
      g.fillText('Spreadsheet in, print-ready cards out.', W / 2, H * 0.84 + H * 0.075)
    }
    return c.toDataURL('image/png').split(',')[1]
  }
  return ev(`(${run.toString()})(${w}, ${h})`)
}
await prepare('light')
await view(1280, 800)
writeFileSync(join(itch, 'cover-630x500.png'), Buffer.from(await cover(630, 500), 'base64')); console.log('wrote docs/itch/cover-630x500.png')
writeFileSync(join(root, 'docs/social-preview.png'), Buffer.from(await cover(1280, 640), 'base64')); console.log('wrote docs/social-preview.png')
// The image link previews show (Open Graph, 1200 x 630); the site serves it from public/.
writeFileSync(join(root, 'public/og-image.png'), Buffer.from(await cover(1200, 630), 'base64')); console.log('wrote public/og-image.png')

ws.close()
cleanup()

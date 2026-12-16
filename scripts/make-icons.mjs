// Draws the app icons into public/. Run once after changing the design:
//   npm run icons
import { createCanvas } from '@napi-rs/canvas'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const out = fileURLToPath(new URL('../public/', import.meta.url))
mkdirSync(out, { recursive: true })

const INK = '#1b1b1d'
const PAPER = '#fafaf9'
const GREY = '#8a8a8e'

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

// Two cards on an ink square. `bleed` fills the whole square (for maskable icons,
// which the system crops); otherwise the square has rounded corners.
function icon(size, { bleed = false, scale = 1 } = {}) {
  const c = createCanvas(size, size)
  const ctx = c.getContext('2d')
  ctx.fillStyle = INK
  if (bleed) ctx.fillRect(0, 0, size, size)
  else { roundRect(ctx, 0, 0, size, size, size * 0.22); ctx.fill() }
  const cw = size * 0.34 * scale
  const ch = cw * 1.4
  const card = (angle, fill, dx) => {
    ctx.save()
    ctx.translate(size / 2 + dx * size, size / 2)
    ctx.rotate((angle * Math.PI) / 180)
    ctx.fillStyle = fill
    roundRect(ctx, -cw / 2, -ch / 2, cw, ch, cw * 0.12)
    ctx.fill()
    ctx.restore()
  }
  card(-12, GREY, -0.06 * scale)
  card(8, PAPER, 0.05 * scale)
  // a small dot on the front card, like a suit pip
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.arc(size / 2 + 0.05 * size * scale - cw * 0.12, size / 2 - ch * 0.2, cw * 0.1, 0, Math.PI * 2)
  ctx.fill()
  return c.toBuffer('image/png')
}

writeFileSync(join(out, 'icon-192.png'), icon(192))
writeFileSync(join(out, 'icon-512.png'), icon(512))
writeFileSync(join(out, 'icon-maskable-512.png'), icon(512, { bleed: true, scale: 0.78 }))
writeFileSync(join(out, 'apple-touch-icon.png'), icon(180, { bleed: true, scale: 0.9 }))

writeFileSync(join(out, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="14" fill="${INK}"/>
<rect x="17" y="13" width="22" height="31" rx="3" fill="${GREY}" transform="rotate(-12 28 28)"/>
<rect x="26" y="19" width="22" height="31" rx="3" fill="${PAPER}" transform="rotate(8 37 35)"/>
<circle cx="34" cy="29" r="2.4" fill="${INK}"/>
</svg>
`)
console.log('icons written to', out)

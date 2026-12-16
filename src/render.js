// Canvas renderer shared by the editor, the card grid and every export,
// so what you see is exactly what prints.
import { FONTS, fillTemplate, resolveLayers } from './model.js'

const PT_TO_MM = 25.4 / 72

export function imageKey(name) {
  return String(name || '').trim().toLowerCase().replace(/\.(png|jpe?g|webp|gif|svg|bmp)$/i, '')
}

// Decodes the project's images once; returns a Map of key -> HTMLImageElement.
const decodeCache = new Map()
export async function loadImages(images) {
  const map = new Map()
  await Promise.all(Object.entries(images || {}).map(async ([name, url]) => {
    let img = decodeCache.get(url)
    if (!img) {
      img = new Image()
      img.src = url
      try { await img.decode() } catch { return }
      decodeCache.set(url, img)
    }
    map.set(imageKey(name), img)
  }))
  return map
}

export function cardPixelSize(project, scale, withBleed) {
  const b = withBleed ? project.settings.bleed : 0
  return {
    w: Math.max(1, Math.round((project.settings.w + 2 * b) * scale)),
    h: Math.max(1, Math.round((project.settings.h + 2 * b) * scale)),
  }
}

function roundRect(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function fontString(l, px) {
  const css = (FONTS[l.font] || FONTS.sans).css
  return `${l.italic ? 'italic ' : ''}${l.bold ? '700' : '400'} ${px}px ${css}`
}

function wrapLines(ctx, text, maxW) {
  const out = []
  for (const para of String(text).split(/\r?\n/)) {
    const words = para.split(/\s+/).filter(Boolean)
    if (!words.length) { out.push(''); continue }
    let line = ''
    for (let word of words) {
      // Break words that are wider than the whole box.
      while (ctx.measureText(word).width > maxW && word.length > 1) {
        let i = word.length - 1
        while (i > 1 && ctx.measureText(word.slice(0, i)).width > maxW) i--
        if (line) { out.push(line); line = '' }
        out.push(word.slice(0, i))
        word = word.slice(i)
      }
      const test = line ? `${line} ${word}` : word
      if (ctx.measureText(test).width <= maxW || !line) line = test
      else { out.push(line); line = word }
    }
    out.push(line)
  }
  return out
}

// Lays text out in the box; with autofit it shrinks the font until it fits.
export function layoutText(ctx, text, l, s) {
  const boxW = l.w * s
  const boxH = l.h * s
  let px = l.size * PT_TO_MM * s
  const minPx = Math.max(1, 3 * PT_TO_MM * s)
  let lines
  for (let i = 0; i < 60; i++) {
    ctx.font = fontString(l, px)
    lines = wrapLines(ctx, text, boxW)
    const h = lines.length * px * (l.lineHeight || 1.2)
    if (!l.autofit || h <= boxH + 0.5 || px <= minPx) break
    px = Math.max(minPx, px * 0.94)
  }
  return { lines, px }
}

function drawText(ctx, l, row, s) {
  const text = fillTemplate(l.text, row)
  if (!text) return
  const { lines, px } = layoutText(ctx, text, l, s)
  const lh = px * (l.lineHeight || 1.2)
  const total = lines.length * lh
  let y = l.y * s
  if (l.valign === 'middle') y += (l.h * s - total) / 2
  else if (l.valign === 'bottom') y += l.h * s - total
  ctx.fillStyle = l.color || '#000'
  ctx.textBaseline = 'middle'
  ctx.textAlign = l.align === 'center' ? 'center' : l.align === 'right' ? 'right' : 'left'
  const x = l.align === 'center' ? (l.x + l.w / 2) * s : l.align === 'right' ? (l.x + l.w) * s : l.x * s
  ctx.save()
  ctx.beginPath()
  ctx.rect(l.x * s - 1, l.y * s - 1, l.w * s + 2, l.h * s + 2)
  ctx.clip()
  lines.forEach((line, i) => ctx.fillText(line, x, y + lh * i + lh / 2))
  ctx.restore()
}

function drawImage(ctx, l, row, s, imgs, placeholders) {
  const key = imageKey(fillTemplate(l.src, row))
  const img = key ? imgs?.get(key) : null
  const x = l.x * s, y = l.y * s, w = l.w * s, h = l.h * s
  if (!img) {
    if (!placeholders) return
    ctx.save()
    ctx.setLineDash([4, 4])
    ctx.strokeStyle = 'rgba(0,0,0,.35)'
    ctx.lineWidth = 1
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)
    ctx.restore()
    return
  }
  const ir = img.naturalWidth / img.naturalHeight
  const br = w / h
  let dw = w, dh = h
  if (l.fit === 'contain' ? ir > br : ir < br) dh = w / ir
  else dw = h * ir
  ctx.save()
  roundRect(ctx, x, y, w, h, (l.radius || 0) * s)
  ctx.clip()
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
  ctx.restore()
}

function drawShape(ctx, l, s) {
  const x = l.x * s, y = l.y * s, w = l.w * s, h = l.h * s
  if (l.type === 'ellipse') {
    ctx.beginPath()
    ctx.ellipse(x + w / 2, y + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2)
  } else {
    roundRect(ctx, x, y, w, h, (l.radius || 0) * s)
  }
  if (l.fill && l.fill !== 'transparent') { ctx.fillStyle = l.fill; ctx.fill() }
  if (l.strokeW > 0) { ctx.strokeStyle = l.stroke || '#000'; ctx.lineWidth = l.strokeW * s; ctx.stroke() }
}

/**
 * Draws one card side onto a canvas.
 * scale: pixels per millimetre. withBleed: include the bleed margin.
 */
export function renderCard(canvas, { project, side = 'front', row, scale, withBleed = false, images, placeholders = false }) {
  const { w, h } = cardPixelSize(project, scale, withBleed)
  if (canvas.width !== w) canvas.width = w
  if (canvas.height !== h) canvas.height = h
  const ctx = canvas.getContext('2d')
  const sideData = project[side]
  const b = withBleed ? project.settings.bleed : 0
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = sideData.bg || '#fff'
  ctx.fillRect(0, 0, w, h)
  ctx.translate(b * scale, b * scale)
  const layers = resolveLayers(sideData, side === 'front' ? project.rules : [], row)
  for (const l of layers) {
    if (!l || l.hidden) continue
    ctx.save()
    ctx.globalAlpha = l.opacity ?? 1
    if (l.type === 'text') drawText(ctx, l, row, scale)
    else if (l.type === 'image') drawImage(ctx, l, row, scale, images, placeholders)
    else drawShape(ctx, l, scale)
    ctx.restore()
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  return canvas
}

export function canvasToBlob(canvas, type = 'image/png', quality) {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), type, quality))
}

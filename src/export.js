// Print-ready PDF, per-card PNGs and Tabletop Simulator deck sheets.
import { PDFDocument, rgb } from 'pdf-lib'
import JSZip from 'jszip'
import { PAGE_SIZES, expandRows, cardLabel, safeFileName } from './model.js'
import { renderCard, canvasToBlob, loadImages } from './render.js'

const MM = 72 / 25.4 // points per millimetre
const tick = () => new Promise((r) => setTimeout(r, 0))

const usesRow = (side) => side.layers.some((l) => /\{\{/.test(l.text || '') || /\{\{/.test(l.src || ''))

// Works out how many cards fit on a page and where they go.
export function pdfLayout(project, opts) {
  const page = PAGE_SIZES[opts.page] || PAGE_SIZES.a4
  const b = opts.bleed ? project.settings.bleed : 0
  const cw = project.settings.w + 2 * b
  const ch = project.settings.h + 2 * b
  const g = Math.max(0, Number(opts.gap) || 0)
  const m = 8
  const fit = (W, H) => {
    const cols = Math.floor((W - 2 * m + g) / (cw + g))
    const rows = Math.floor((H - 2 * m + g) / (ch + g))
    return { W, H, cols: Math.max(0, cols), rows: Math.max(0, rows) }
  }
  const portrait = fit(page.w, page.h)
  const landscape = fit(page.h, page.w)
  const best = landscape.cols * landscape.rows > portrait.cols * portrait.rows ? landscape : portrait
  const gridW = best.cols * cw + (best.cols - 1) * g
  const gridH = best.rows * ch + (best.rows - 1) * g
  return { ...best, b, cw, ch, g, x0: (best.W - gridW) / 2, y0: (best.H - gridH) / 2, gridW, gridH, perPage: best.cols * best.rows }
}

async function canvasJpegBytes(canvas) {
  const blob = await canvasToBlob(canvas, 'image/jpeg', 0.92)
  return new Uint8Array(await blob.arrayBuffer())
}

export async function exportPdf(project, opts, onProgress = () => {}) {
  const L = pdfLayout(project, opts)
  if (!L.perPage) throw new Error('too_big')
  const cards = expandRows(project)
  if (!cards.length) throw new Error('no_cards')
  const images = await loadImages(project.images)
  const scale = (opts.dpi || 300) / 25.4
  const doc = await PDFDocument.create()
  doc.setTitle(project.name || 'Cards')
  doc.setCreator('Deckpress')
  const canvas = document.createElement('canvas')
  const frontCache = new Map()
  const backCache = new Map()
  const backByRow = usesRow(project.back)
  const embed = async (side, row, key, cache) => {
    if (cache.has(key)) return cache.get(key)
    renderCard(canvas, { project, side, row, scale, withBleed: !!opts.bleed, images })
    const img = await doc.embedJpg(await canvasJpegBytes(canvas))
    cache.set(key, img)
    return img
  }
  const pages = Math.ceil(cards.length / L.perPage)
  const total = cards.length * (opts.backs ? 2 : 1)
  let done = 0
  for (let p = 0; p < pages; p++) {
    const slice = cards.slice(p * L.perPage, (p + 1) * L.perPage)
    for (const side of opts.backs ? ['front', 'back'] : ['front']) {
      const page = doc.addPage([L.W * MM, L.H * MM])
      for (let i = 0; i < slice.length; i++) {
        const { row, index } = slice[i]
        let col = i % L.cols
        const r = Math.floor(i / L.cols)
        // Backs are mirrored left-right so they line up when printed double-sided.
        if (side === 'back') col = L.cols - 1 - col
        const img = side === 'front'
          ? await embed('front', row, index, frontCache)
          : await embed('back', row, backByRow ? index : 0, backCache)
        const x = L.x0 + col * (L.cw + L.g)
        const yTop = L.y0 + r * (L.ch + L.g)
        page.drawImage(img, { x: x * MM, y: (L.H - yTop - L.ch) * MM, width: L.cw * MM, height: L.ch * MM })
        done++
        if (done % 3 === 0) { onProgress(done, total); await tick() }
      }
      if (opts.cropMarks) drawCropMarks(page, L, Math.min(slice.length, L.perPage), side === 'back')
    }
  }
  onProgress(total, total)
  return new Blob([await doc.save()], { type: 'application/pdf' })
}

function drawCropMarks(page, L, count, mirrored) {
  const usedRows = Math.ceil(count / L.cols)
  const usedCols = Math.min(count, L.cols)
  const line = (x1, y1, x2, y2) => page.drawLine({
    start: { x: x1 * MM, y: (L.H - y1) * MM },
    end: { x: x2 * MM, y: (L.H - y2) * MM },
    thickness: 0.3,
    color: rgb(0, 0, 0),
  })
  const len = 5
  const off = 1.5
  const colStart = mirrored ? L.cols - usedCols : 0
  const top = L.y0
  const bottom = L.y0 + usedRows * L.ch + (usedRows - 1) * L.g
  const left = L.x0 + colStart * (L.cw + L.g)
  const right = left + usedCols * L.cw + (usedCols - 1) * L.g
  for (let c = colStart; c < colStart + usedCols; c++) {
    const cx = L.x0 + c * (L.cw + L.g)
    for (const x of [cx + L.b, cx + L.cw - L.b]) {
      line(x, Math.max(0.5, top - off - len), x, top - off)
      line(x, bottom + off, x, Math.min(L.H - 0.5, bottom + off + len))
    }
  }
  for (let r = 0; r < usedRows; r++) {
    const cy = L.y0 + r * (L.ch + L.g)
    for (const y of [cy + L.b, cy + L.ch - L.b]) {
      line(Math.max(0.5, left - off - len), y, left - off, y)
      line(right + off, y, Math.min(L.W - 0.5, right + off + len), y)
    }
  }
}

export async function exportPngZip(project, opts, onProgress = () => {}) {
  const rows = project.data.rows
  if (!rows.length) throw new Error('no_cards')
  const images = await loadImages(project.images)
  const scale = (opts.dpi || 300) / 25.4
  const zip = new JSZip()
  const canvas = document.createElement('canvas')
  const total = rows.length + 1
  for (let i = 0; i < rows.length; i++) {
    renderCard(canvas, { project, side: 'front', row: rows[i], scale, withBleed: !!opts.bleed, images })
    const name = `${String(i + 1).padStart(3, '0')}_${safeFileName(cardLabel(project, rows[i], i))}.png`
    zip.file(name, await (await canvasToBlob(canvas)).arrayBuffer())
    onProgress(i + 1, total)
    await tick()
  }
  renderCard(canvas, { project, side: 'back', row: rows[0], scale, withBleed: !!opts.bleed, images })
  zip.file('back.png', await (await canvasToBlob(canvas)).arrayBuffer())
  onProgress(total, total)
  return zip.generateAsync({ type: 'blob' })
}

// Tabletop Simulator wants sheets of up to 10 × 7 cards. The last slot of each
// sheet is TTS's "hidden" card, so it holds the card back.
export async function exportTts(project, onProgress = () => {}) {
  const cards = expandRows(project)
  if (!cards.length) throw new Error('no_cards')
  const images = await loadImages(project.images)
  const ratio = project.settings.h / project.settings.w
  const perSheet = 69
  const sheets = Math.ceil(cards.length / perSheet)
  const zip = new JSZip()
  const card = document.createElement('canvas')
  const notes = []
  let done = 0
  for (let s = 0; s < sheets; s++) {
    const slice = cards.slice(s * perSheet, (s + 1) * perSheet)
    const slots = slice.length + 1
    const cols = Math.min(10, Math.max(2, slots))
    const rows = Math.ceil(slots / cols)
    const cardW = Math.floor(Math.min(500, 4096 / cols, 4096 / rows / ratio))
    const cardH = Math.round(cardW * ratio)
    const scale = cardW / project.settings.w
    const sheet = document.createElement('canvas')
    sheet.width = cols * cardW
    sheet.height = rows * cardH
    const ctx = sheet.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, sheet.width, sheet.height)
    for (let i = 0; i < slice.length; i++) {
      renderCard(card, { project, side: 'front', row: slice[i].row, scale, images })
      ctx.drawImage(card, (i % cols) * cardW, Math.floor(i / cols) * cardH, cardW, cardH)
      done++
      if (done % 4 === 0) { onProgress(done, cards.length); await tick() }
    }
    renderCard(card, { project, side: 'back', row: slice[0].row, scale, images })
    const last = cols * rows - 1
    ctx.drawImage(card, (last % cols) * cardW, Math.floor(last / cols) * cardH, cardW, cardH)
    zip.file(`deck_${s + 1}.png`, await (await canvasToBlob(sheet)).arrayBuffer())
    notes.push(`deck_${s + 1}.png: width ${cols}, height ${rows}, number ${slice.length}`)
  }
  {
    const scale = 600 / project.settings.w
    renderCard(card, { project, side: 'back', row: cards[0].row, scale, images })
    zip.file('back.png', await (await canvasToBlob(card)).arrayBuffer())
  }
  zip.file('tabletop-simulator.txt', [
    'Tabletop Simulator import',
    '',
    'In TTS: Objects > Components > Custom > Deck.',
    'Face: upload a deck_N.png file. Back: upload back.png.',
    'Then type the numbers below into Width, Height and Number:',
    '',
    ...notes,
    '',
  ].join('\n'))
  onProgress(cards.length, cards.length)
  return zip.generateAsync({ type: 'blob' })
}

export function projectBlob(project) {
  return new Blob([JSON.stringify(project)], { type: 'application/json' })
}

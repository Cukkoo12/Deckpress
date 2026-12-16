// Reads card data from CSV, TSV, pasted spreadsheet cells or .xlsx files.
// Everything happens in the browser; nothing is uploaded.
import Papa from 'papaparse'
import readXlsxFile from 'read-excel-file'
import { cellText } from './model.js'

// Turns a 2D array (first row = headers) into { columns, rows }.
export function tableFromMatrix(matrix) {
  const clean = (matrix || []).filter((r) => Array.isArray(r) && r.some((c) => cellText(c).trim() !== ''))
  if (!clean.length) throw new Error('empty')
  const header = clean[0].map((h, i) => cellText(h).trim() || `column${i + 1}`)
  // Make headers unique so every column can be bound.
  const seen = new Map()
  const columns = header.map((h) => {
    const n = seen.get(h) || 0
    seen.set(h, n + 1)
    return n ? `${h}_${n + 1}` : h
  })
  const rows = clean.slice(1).map((r) => Object.fromEntries(columns.map((c, i) => [c, cellText(r[i])])))
  return { columns, rows }
}

export function parseDelimited(text) {
  const res = Papa.parse(String(text).replace(/^﻿/, ''), { skipEmptyLines: 'greedy', delimiter: '' })
  return tableFromMatrix(res.data)
}

export async function parseFile(file) {
  const name = file.name.toLowerCase()
  if (name.endsWith('.xlsx')) {
    const matrix = await readXlsxFile(file)
    return tableFromMatrix(matrix)
  }
  if (name.endsWith('.xls') || name.endsWith('.ods') || name.endsWith('.numbers')) {
    throw new Error('format')
  }
  return parseDelimited(await file.text())
}

export function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = () => reject(r.error)
    r.readAsDataURL(file)
  })
}

// Shrinks very large photos so projects stay small; keeps PNG transparency.
export async function prepareImage(file, maxSide = 2000) {
  const url = await readAsDataURL(file)
  if (file.type === 'image/svg+xml') return url
  const img = new Image()
  img.src = url
  try { await img.decode() } catch { throw new Error('image') }
  const big = Math.max(img.naturalWidth, img.naturalHeight)
  if (big <= maxSide && file.size < 1.5e6) return url
  const k = Math.min(1, maxSide / big)
  const c = document.createElement('canvas')
  c.width = Math.round(img.naturalWidth * k)
  c.height = Math.round(img.naturalHeight * k)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return file.type === 'image/png' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9)
}

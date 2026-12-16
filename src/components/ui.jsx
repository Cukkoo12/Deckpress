import { useEffect, useRef, useState } from 'react'

// A <details> menu that closes when you pick something, click elsewhere or press Escape.
export function useMenu() {
  const ref = useRef(null)
  const close = () => { if (ref.current) ref.current.open = false }
  useEffect(() => {
    const onDown = (e) => { const m = ref.current; if (m?.open && !m.contains(e.target)) m.open = false }
    const onKey = (e) => { const m = ref.current; if (e.key === 'Escape' && m?.open) { m.open = false; m.querySelector('summary')?.focus() } }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey) }
  }, [])
  return [ref, close]
}

export function Toast({ toast, onDone }) {
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(onDone, toast.kind === 'error' ? 6000 : 3000)
    return () => clearTimeout(id)
  }, [toast, onDone])
  if (!toast) return null
  return <div className={`toast ${toast.kind}`} role={toast.kind === 'error' ? 'alert' : 'status'}>{toast.msg}</div>
}

// A dialog: takes focus, keeps Tab inside, closes on Escape or a click outside, and
// gives focus back to whatever opened it.
export function Modal({ label, onClose, children }) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    const opener = document.activeElement
    const box = ref.current
    const focusable = () => [...box.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((x) => !x.disabled)
    focusable()[0]?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); return }
      if (e.key !== 'Tab') return
      const f = focusable()
      if (!f.length) return
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus() }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); opener?.focus?.() }
  }, [])
  return (
    <div className="modal" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="box" role="dialog" aria-modal="true" aria-label={label} ref={ref}>{children}</div>
    </div>
  )
}

export function Field({ label, children, wide }) {
  return (
    <label className={`field${wide ? ' wide' : ''}`}>
      <span>{label}</span>
      {children}
    </label>
  )
}

// Number box that lets you type freely and commits a clean number.
export function Num({ value, onChange, step = 0.5, min, max, onFocus }) {
  const [text, setText] = useState(fmt(value))
  useEffect(() => { setText(fmt(value)) }, [value])
  const commit = (s) => {
    const n = parseFloat(String(s).replace(',', '.'))
    if (!Number.isFinite(n)) { setText(fmt(value)); return }
    let v = n
    if (min !== undefined) v = Math.max(min, v)
    if (max !== undefined) v = Math.min(max, v)
    onChange(v)
  }
  return (
    <input type="number" inputMode="decimal" step={step} min={min} max={max} value={text}
      onFocus={onFocus}
      onChange={(e) => { setText(e.target.value); const n = parseFloat(e.target.value); if (Number.isFinite(n)) commit(e.target.value) }}
      onBlur={(e) => commit(e.target.value)} />
  )
}

function fmt(v) {
  if (!Number.isFinite(v)) return ''
  return String(Math.round(v * 100) / 100)
}

// A colour picker next to a hex box. Both need a name: a label only names its first control.
export function Color({ value, onChange, onFocus, label }) {
  const safe = /^#[0-9a-f]{6}$/i.test(value || '') ? value : '#000000'
  return (
    <span className="color">
      <input type="color" value={safe} aria-label={label} onFocus={onFocus} onChange={(e) => onChange(e.target.value)} />
      <input type="text" value={value || ''} aria-label={label ? `${label} #` : undefined} onFocus={onFocus} spellCheck="false"
        onChange={(e) => onChange(e.target.value)} />
    </span>
  )
}

export function Seg({ options, value, onChange }) {
  return (
    <span className="seg">
      {options.map(([v, label]) => (
        <button key={v} type="button" className={value === v ? 'on' : ''} aria-pressed={value === v} onClick={() => onChange(v)}>{label}</button>
      ))}
    </span>
  )
}

export function Progress({ done, total, label }) {
  const pct = total ? Math.round((done / total) * 100) : 0
  return (
    <div className="progress" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${pct}%` }} />
      <span>{label}</span>
    </div>
  )
}

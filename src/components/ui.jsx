import { useEffect, useState } from 'react'

export function Toast({ toast, onDone }) {
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(onDone, toast.kind === 'error' ? 6000 : 3000)
    return () => clearTimeout(id)
  }, [toast, onDone])
  if (!toast) return null
  return <div className={`toast ${toast.kind}`} role="status">{toast.msg}</div>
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

export function Color({ value, onChange, onFocus }) {
  const safe = /^#[0-9a-f]{6}$/i.test(value || '') ? value : '#000000'
  return (
    <span className="color">
      <input type="color" value={safe} onFocus={onFocus} onChange={(e) => onChange(e.target.value)} />
      <input type="text" value={value || ''} onFocus={onFocus} spellCheck="false"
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
    <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${pct}%` }} />
      <span>{label}</span>
    </div>
  )
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useT } from '../i18n.js'
import { CARD_SIZES, cardLabel, makeLayer, newId } from '../model.js'
import CardCanvas from './CardCanvas.jsx'
import Inspector from './Inspector.jsx'
import RulesPanel from './RulesPanel.jsx'
import { Color, Field, Num } from './ui.jsx'

const SNAP = 0.5
const snap = (v) => Math.round(v / SNAP) * SNAP
const TYPE_ICON = { text: 'T', image: '▣', rect: '▢', ellipse: '◯' }

export default function DesignView(props) {
  const { project, setProject, checkpoint, images, fontsTick, rowIndex, setRowIndex, setTab } = props
  const t = useT()
  const [side, setSide] = useState('front')
  const [selected, setSelected] = useState(null)
  const rows = project.data.rows
  const row = rows[rowIndex] || null
  const layers = project[side].layers
  const sel = layers.find((l) => l.id === selected) || null

  const updateSide = (fn, opts) => setProject((p) => ({ ...p, [side]: fn(p[side]) }), opts)
  const changeLayer = (id, patch, record = true) =>
    updateSide((s) => ({ ...s, layers: s.layers.map((l) => (l.id === id ? { ...l, ...patch } : l)) }), { record })

  const addLayer = (type) => {
    const { w, h } = project.settings
    const l = makeLayer(type)
    l.x = snap(Math.max(0, (w - l.w) / 2))
    l.y = snap(Math.max(0, (h - l.h) / 2))
    if (type === 'text' && project.data.columns[0] && side === 'front') l.text = `{{${project.data.columns[0]}}}`
    updateSide((s) => ({ ...s, layers: [...s.layers, l] }))
    setSelected(l.id)
  }

  const removeLayer = (id) => {
    setProject((p) => ({
      ...p,
      [side]: { ...p[side], layers: p[side].layers.filter((l) => l.id !== id) },
      rules: p.rules.filter((r) => r.layerId !== id),
    }))
    setSelected(null)
  }

  const duplicateLayer = (id) => {
    const src = layers.find((l) => l.id === id)
    if (!src) return
    const copy = { ...src, id: newId(), name: `${src.name} 2`, x: snap(src.x + 2), y: snap(src.y + 2) }
    updateSide((s) => {
      const i = s.layers.findIndex((l) => l.id === id)
      const next = [...s.layers]
      next.splice(i + 1, 0, copy)
      return { ...s, layers: next }
    })
    setSelected(copy.id)
  }

  const moveLayer = (id, dir) => updateSide((s) => {
    const i = s.layers.findIndex((l) => l.id === id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= s.layers.length) return s
    const next = [...s.layers]
    ;[next[i], next[j]] = [next[j], next[i]]
    return { ...s, layers: next }
  })

  // Keyboard: nudge, delete, duplicate.
  useEffect(() => {
    const onKey = (e) => {
      if (!sel) return
      const tag = (e.target.tagName || '').toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return
      if (document.querySelector('.modal')) return
      const step = e.shiftKey ? 5 : SNAP
      const map = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
      if (map[e.key]) {
        e.preventDefault()
        changeLayer(sel.id, { x: snap(sel.x + map[e.key][0]), y: snap(sel.y + map[e.key][1]) })
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault(); removeLayer(sel.id)
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault(); duplicateLayer(sel.id)
      } else if (e.key === 'Escape') setSelected(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const sizeKey = Object.keys(CARD_SIZES).find((k) => CARD_SIZES[k].w === project.settings.w && CARD_SIZES[k].h === project.settings.h) || 'custom'
  const setSettings = (patch, opts) => setProject((p) => ({ ...p, settings: { ...p.settings, ...patch } }), opts)

  return (
    <section className="view design">
      <div className="design-grid">
        <aside className="col-left">
          <div className="panel">
            <h2>{t('layers')}</h2>
            <div className="addbar">
              {['text', 'image', 'rect', 'ellipse'].map((ty) => (
                <button key={ty} className="small" onClick={() => addLayer(ty)}>+ {t(`add_${ty}`)}</button>
              ))}
            </div>
            {layers.length === 0 ? <p className="muted">{t('no_layers')}</p> : (
              <ul className="layers">
                {[...layers].reverse().map((l) => (
                  <li key={l.id} className={l.id === selected ? 'on' : ''}>
                    <button className="lname" aria-pressed={l.id === selected} onClick={() => setSelected(l.id)}>
                      <i>{TYPE_ICON[l.type]}</i><span>{l.name}</span>
                    </button>
                    <button className={`ghost small eye${l.hidden ? ' off' : ''}`} title={l.hidden ? t('show') : t('hide')} aria-label={l.hidden ? t('show') : t('hide')}
                      onClick={() => changeLayer(l.id, { hidden: !l.hidden })}>{l.hidden ? '○' : '●'}</button>
                    <button className="ghost small" title={t('up')} aria-label={t('up')} onClick={() => moveLayer(l.id, 1)}>↑</button>
                    <button className="ghost small" title={t('down')} aria-label={t('down')} onClick={() => moveLayer(l.id, -1)}>↓</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <details className="panel fold">
            <summary><h2>{t('card_settings')}</h2><span className="muted">{CARD_SIZES[sizeKey]?.label || t('custom')}</span></summary>
            <div className="fields">
              <Field label={t('card_size')} wide>
                <select value={sizeKey} onChange={(e) => {
                  const s = CARD_SIZES[e.target.value]
                  if (s) setSettings({ size: e.target.value, w: s.w, h: s.h })
                }}>
                  {Object.entries(CARD_SIZES).map(([k, s]) => <option key={k} value={k}>{s.label} mm</option>)}
                  <option value="custom">{t('custom')}</option>
                </select>
              </Field>
              <Field label={`${t('width')} (${t('mm')})`}><Num value={project.settings.w} min={10} max={300} onFocus={checkpoint} onChange={(v) => setSettings({ w: v }, { record: false })} /></Field>
              <Field label={`${t('height')} (${t('mm')})`}><Num value={project.settings.h} min={10} max={300} onFocus={checkpoint} onChange={(v) => setSettings({ h: v }, { record: false })} /></Field>
              <Field label={`${t('bleed')} (${t('mm')})`}><Num value={project.settings.bleed} min={0} max={10} onFocus={checkpoint} onChange={(v) => setSettings({ bleed: v }, { record: false })} /></Field>
              <Field label={`${t('background')} · ${t(side)}`} wide>
                <Color label={`${t('background')} · ${t(side)}`} value={project[side].bg} onFocus={checkpoint} onChange={(v) => updateSide((s) => ({ ...s, bg: v }), { record: false })} />
              </Field>
            </div>
          </details>
          {side === 'front' && <RulesPanel project={project} setProject={setProject} checkpoint={checkpoint} />}
        </aside>

        <div className="col-stage">
          <div className="stage-bar">
            <span className="seg">
              {['front', 'back'].map((s) => (
                <button key={s} className={side === s ? 'on' : ''} aria-pressed={side === s} onClick={() => { setSide(s); setSelected(null) }}>{t(s)}</button>
              ))}
            </span>
            {side === 'front' && rows.length > 0 && (
              <span className="rownav">
                <button className="ghost icon" aria-label={t('prev')} disabled={rowIndex <= 0} onClick={() => setRowIndex(rowIndex - 1)}>‹</button>
                <span>{t('card_of', { i: rowIndex + 1, n: rows.length })}<b>{cardLabel(project, row, rowIndex)}</b></span>
                <button className="ghost icon" aria-label={t('next')} disabled={rowIndex >= rows.length - 1} onClick={() => setRowIndex(rowIndex + 1)}>›</button>
              </span>
            )}
            {side === 'back' && <span className="muted">{t('back_note')}</span>}
          </div>
          {side === 'front' && rows.length === 0 && (
            <p className="notice">{t('needs_data')} <button className="link" onClick={() => setTab('data')}>{t('tab_data')} →</button></p>
          )}
          <Stage project={project} side={side} row={side === 'front' ? row : rows[0] || null} images={images} fontsTick={fontsTick}
            label={t('card_preview', { name: side === 'front' ? cardLabel(project, row, rowIndex) : t('back') })}
            layers={layers} selected={selected} onSelect={setSelected} changeLayer={changeLayer} checkpoint={checkpoint} />
          <p className="muted hint">{t('editor_hint')}</p>
        </div>

        <aside className="col-right">
          {sel ? (
            <Inspector layer={sel} project={project} side={side} checkpoint={checkpoint}
              onChange={(patch, record) => changeLayer(sel.id, patch, record)}
              onDelete={() => removeLayer(sel.id)} onDuplicate={() => duplicateLayer(sel.id)} />
          ) : (
            <p className="muted empty-note">{t('select_layer')}</p>
          )}
        </aside>
      </div>
    </section>
  )
}

function Stage({ project, side, row, images, fontsTick, label, layers, selected, onSelect, changeLayer, checkpoint }) {
  const wrapRef = useRef(null)
  const [box, setBox] = useState({ w: 360, h: 600 })
  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: window.innerHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const b = project.settings.bleed
  const totalW = project.settings.w + 2 * b
  const totalH = project.settings.h + 2 * b
  const scale = Math.max(1, Math.min((box.w - 8) / totalW, 560 / totalW, (box.h * 0.7) / totalH))
  const cssW = totalW * scale

  const startDrag = (e, l, mode) => {
    e.preventDefault()
    e.stopPropagation()
    onSelect(l.id)
    checkpoint()
    const sx = e.clientX, sy = e.clientY
    const start = { ...l }
    const move = (ev) => {
      const dx = (ev.clientX - sx) / scale
      const dy = (ev.clientY - sy) / scale
      if (mode === 'move') changeLayer(l.id, { x: snap(start.x + dx), y: snap(start.y + dy) }, false)
      else changeLayer(l.id, { w: Math.max(1, snap(start.w + dx)), h: Math.max(1, snap(start.h + dy)) }, false)
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  return (
    <div className="stage-wrap" ref={wrapRef}>
      <div className="stage" role="img" aria-label={label} style={{ width: cssW, height: totalH * scale }} onPointerDown={() => onSelect(null)}>
        <CardCanvas project={project} side={side} row={row} images={images} width={cssW} withBleed placeholders fontsTick={fontsTick} />
        <div className="trim" style={{ left: b * scale, top: b * scale, width: project.settings.w * scale, height: project.settings.h * scale }} />
        {layers.map((l) => (
          <div key={l.id}
            className={`lbox${l.id === selected ? ' sel' : ''}${l.hidden ? ' hidden' : ''}`}
            style={{ left: (b + l.x) * scale, top: (b + l.y) * scale, width: Math.max(4, l.w * scale), height: Math.max(4, l.h * scale) }}
            onPointerDown={(e) => !l.hidden && startDrag(e, l, 'move')}>
            {l.id === selected && <span className="handle" onPointerDown={(e) => startDrag(e, l, 'resize')} />}
          </div>
        ))}
      </div>
    </div>
  )
}

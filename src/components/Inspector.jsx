import { useRef } from 'react'
import { useT } from '../i18n.js'
import { FONTS } from '../model.js'
import { Color, Field, Num, Seg } from './ui.jsx'

export default function Inspector({ layer: l, project, side, onChange, onDelete, onDuplicate, checkpoint }) {
  const t = useT()
  const textRef = useRef(null)
  const cols = project.data.columns
  const set = (patch) => onChange(patch, true)
  const live = (patch) => onChange(patch, false)

  const insertField = (c) => {
    const el = textRef.current
    const token = `{{${c}}}`
    const cur = l.text || ''
    if (el && document.activeElement === el) {
      const a = el.selectionStart, b = el.selectionEnd
      set({ text: cur.slice(0, a) + token + cur.slice(b) })
      requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + token.length, a + token.length) })
    } else set({ text: cur + token })
  }

  const srcMatch = /^\{\{\s*(.+?)\s*\}\}$/.exec(l.src || '')
  const srcMode = srcMatch ? 'column' : 'fixed'

  return (
    <div className="panel inspector">
      <div className="row between">
        <h2>{t('layer')}</h2>
        <div className="row">
          <button className="ghost small" onClick={onDuplicate}>{t('duplicate')}</button>
          <button className="ghost small danger" onClick={onDelete}>{t('delete')}</button>
        </div>
      </div>
      <div className="fields">
        <Field label={t('name')} wide>
          <input value={l.name} onFocus={checkpoint} onChange={(e) => live({ name: e.target.value })} />
        </Field>
        <div className="field wide">
          <span>{t('position')}</span>
          <div className="four">
            <Field label={t('x')}><Num value={l.x} onFocus={checkpoint} onChange={(v) => live({ x: v })} /></Field>
            <Field label={t('y')}><Num value={l.y} onFocus={checkpoint} onChange={(v) => live({ y: v })} /></Field>
            <Field label={t('w')}><Num value={l.w} min={1} onFocus={checkpoint} onChange={(v) => live({ w: v })} /></Field>
            <Field label={t('h')}><Num value={l.h} min={1} onFocus={checkpoint} onChange={(v) => live({ h: v })} /></Field>
          </div>
        </div>

        {l.type === 'text' && <>
          <Field label={t('text')} wide>
            <textarea ref={textRef} rows={3} value={l.text} onFocus={checkpoint} onChange={(e) => live({ text: e.target.value })} />
          </Field>
          {cols.length > 0 && side === 'front' && (
            <div className="chips wide">
              <span className="muted">{t('insert_field')}:</span>
              {cols.map((c) => <button key={c} type="button" className="chip" onMouseDown={(e) => e.preventDefault()} onClick={() => insertField(c)}>{c}</button>)}
            </div>
          )}
          <Field label={t('font')}>
            <select value={l.font} onChange={(e) => set({ font: e.target.value })}>
              {Object.entries(FONTS).map(([k, f]) => <option key={k} value={k}>{f.label}</option>)}
            </select>
          </Field>
          <Field label={t('size_pt')}><Num value={l.size} min={3} max={200} onFocus={checkpoint} onChange={(v) => live({ size: v })} /></Field>
          <Field label={t('color')} wide><Color label={t('color')} value={l.color} onFocus={checkpoint} onChange={(v) => live({ color: v })} /></Field>
          <div className="field wide">
            <span>{t('align')}</span>
            <Seg value={l.align} onChange={(v) => set({ align: v })} options={[['left', t('left')], ['center', t('center')], ['right', t('right')]]} />
          </div>
          <div className="field wide">
            <span>{t('valign')}</span>
            <Seg value={l.valign} onChange={(v) => set({ valign: v })} options={[['top', t('top')], ['middle', t('middle')], ['bottom', t('bottom')]]} />
          </div>
          <div className="field wide checks">
            <label><input type="checkbox" checked={!!l.bold} onChange={(e) => set({ bold: e.target.checked })} /> {t('bold')}</label>
            <label><input type="checkbox" checked={!!l.italic} onChange={(e) => set({ italic: e.target.checked })} /> {t('italic')}</label>
            <label><input type="checkbox" checked={!!l.autofit} onChange={(e) => set({ autofit: e.target.checked })} /> {t('autofit')}</label>
          </div>
        </>}

        {l.type === 'image' && <>
          <div className="field wide">
            <span>{t('image_source')}</span>
            <Seg value={srcMode} onChange={(m) => set({ src: m === 'column' ? (cols[0] ? `{{${cols[0]}}}` : '') : '' })}
              options={[['column', t('from_column')], ['fixed', t('fixed_image')]]} />
          </div>
          {srcMode === 'column' ? (
            <Field label={t('from_column')} wide>
              <select value={srcMatch?.[1] || ''} onChange={(e) => set({ src: `{{${e.target.value}}}` })}>
                {!cols.includes(srcMatch?.[1]) && <option value={srcMatch?.[1] || ''}>{srcMatch?.[1] || t('choose')}</option>}
                {cols.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
          ) : (
            <Field label={t('fixed_image')} wide>
              <select value={l.src || ''} onChange={(e) => set({ src: e.target.value })}>
                <option value="">{t('choose')}</option>
                {Object.keys(project.images).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </Field>
          )}
          <Field label={t('fit')}>
            <select value={l.fit} onChange={(e) => set({ fit: e.target.value })}>
              <option value="cover">{t('cover')}</option>
              <option value="contain">{t('contain')}</option>
            </select>
          </Field>
          <Field label={`${t('radius')} (mm)`}><Num value={l.radius || 0} min={0} onFocus={checkpoint} onChange={(v) => live({ radius: v })} /></Field>
        </>}

        {(l.type === 'rect' || l.type === 'ellipse') && <>
          <Field label={t('fill')} wide>
            <Color label={t('fill')} value={l.fill === 'transparent' ? '' : l.fill} onFocus={checkpoint} onChange={(v) => live({ fill: v || 'transparent' })} />
          </Field>
          <div className="field wide checks">
            <label><input type="checkbox" checked={l.fill === 'transparent'} onChange={(e) => set({ fill: e.target.checked ? 'transparent' : '#e8e2d4' })} /> {t('no_fill')}</label>
          </div>
          <Field label={t('stroke')} wide><Color label={t('stroke')} value={l.stroke} onFocus={checkpoint} onChange={(v) => live({ stroke: v })} /></Field>
          <Field label={`${t('stroke_w')} (mm)`}><Num value={l.strokeW || 0} step={0.1} min={0} onFocus={checkpoint} onChange={(v) => live({ strokeW: v })} /></Field>
          {l.type === 'rect' && <Field label={`${t('radius')} (mm)`}><Num value={l.radius || 0} min={0} onFocus={checkpoint} onChange={(v) => live({ radius: v })} /></Field>}
        </>}

        <details className="more wide">
          <summary>{t('more')}</summary>
          <div className="fields">
            {l.type === 'text' && (
              <Field label={t('line_height')}><Num value={l.lineHeight} step={0.05} min={0.6} max={3} onFocus={checkpoint} onChange={(v) => live({ lineHeight: v })} /></Field>
            )}
            <Field label={t('opacity')} wide>
              <input type="range" min="0" max="1" step="0.05" value={l.opacity ?? 1} onPointerDown={checkpoint} onChange={(e) => live({ opacity: parseFloat(e.target.value) })} />
            </Field>
          </div>
        </details>
      </div>
    </div>
  )
}

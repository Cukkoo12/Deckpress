import { useT } from '../i18n.js'
import { newId } from '../model.js'
import { Color } from './ui.jsx'

const PROPS_BY_TYPE = {
  text: ['color', 'text', 'hidden'],
  image: ['src', 'hidden'],
  rect: ['fill', 'stroke', 'hidden'],
  ellipse: ['fill', 'stroke', 'hidden'],
}
const COLOR_PROPS = new Set(['color', 'fill', 'stroke'])
const OPS = ['eq', 'neq', 'contains', 'empty', 'notempty']

export default function RulesPanel({ project, setProject, checkpoint }) {
  const t = useT()
  const cols = project.data.columns
  const layers = project.front.layers
  const rules = project.rules

  const update = (id, patch, record = true) => setProject((p) => ({
    ...p, rules: p.rules.map((r) => (r.id === id ? { ...r, ...patch } : r)),
  }), { record })

  const add = () => {
    const layer = layers[0]
    if (!layer || !cols.length) return
    const prop = PROPS_BY_TYPE[layer.type][0]
    setProject((p) => ({
      ...p,
      rules: [...p.rules, { id: newId('r'), column: cols[0], op: 'eq', value: '', layerId: layer.id, prop, newValue: COLOR_PROPS.has(prop) ? '#e4572e' : '' }],
    }))
  }

  return (
    <details className="panel rules fold">
      <summary><h2>{t('rules')}</h2><span className="muted">{rules.length || ''}</span></summary>
      <p className="muted">{t('rules_intro')}</p>
      <div className="row"><button className="small" onClick={add} disabled={!layers.length || !cols.length}>{t('add_rule')}</button></div>
      {rules.map((r) => {
        const layer = layers.find((l) => l.id === r.layerId)
        const props = PROPS_BY_TYPE[layer?.type] || ['hidden']
        const needsValue = r.op !== 'empty' && r.op !== 'notempty'
        return (
          <div key={r.id} className="rule">
            <div className="rule-line">
              <span>{t('when')}</span>
              <select aria-label={t('rule_column')} value={r.column} onChange={(e) => update(r.id, { column: e.target.value })}>
                {!cols.includes(r.column) && <option value={r.column}>{r.column}</option>}
                {cols.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select aria-label={t('rule_op')} value={r.op} onChange={(e) => update(r.id, { op: e.target.value })}>
                {OPS.map((o) => <option key={o} value={o}>{t(`op_${o}`)}</option>)}
              </select>
              {needsValue && <input aria-label={t('rule_value')} className="short" value={r.value} onFocus={checkpoint} onChange={(e) => update(r.id, { value: e.target.value }, false)} />}
            </div>
            <div className="rule-line">
              <span>→</span>
              <select aria-label={t('layer')} value={r.layerId} onChange={(e) => {
                const nl = layers.find((l) => l.id === e.target.value)
                const np = PROPS_BY_TYPE[nl?.type] || ['hidden']
                update(r.id, { layerId: e.target.value, prop: np.includes(r.prop) ? r.prop : np[0] })
              }}>
                {layers.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              <select aria-label={t('rule_prop')} value={r.prop} onChange={(e) => update(r.id, { prop: e.target.value, newValue: COLOR_PROPS.has(e.target.value) ? '#e4572e' : '' })}>
                {props.map((p) => <option key={p} value={p}>{t(`prop_${p}`)}</option>)}
              </select>
              {COLOR_PROPS.has(r.prop) && <Color label={t('color')} value={r.newValue} onFocus={checkpoint} onChange={(v) => update(r.id, { newValue: v }, false)} />}
              {(r.prop === 'text' || r.prop === 'src') && (
                r.prop === 'src' && Object.keys(project.images).length
                  ? <select aria-label={t('image_source')} value={r.newValue} onChange={(e) => update(r.id, { newValue: e.target.value })}>
                    <option value="">{t('choose')}</option>
                    {Object.keys(project.images).map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                  : <input aria-label={t('rule_new_value')} className="short" value={r.newValue} onFocus={checkpoint} onChange={(e) => update(r.id, { newValue: e.target.value }, false)} />
              )}
              <button className="ghost small danger" aria-label={t('delete')} onClick={() => setProject((p) => ({ ...p, rules: p.rules.filter((x) => x.id !== r.id) }))}>✕</button>
            </div>
          </div>
        )
      })}
    </details>
  )
}

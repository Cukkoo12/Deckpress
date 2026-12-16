import { useRef, useState } from 'react'
import { useT } from '../i18n.js'
import { parseDelimited, parseFile, prepareImage } from '../data.js'
import { expandRows } from '../model.js'
import { EXAMPLES } from '../examples.js'
import { Field, useMenu } from './ui.jsx'
import { FanArt } from './art.jsx'

const PREVIEW_ROWS = 50
const WELCOME_KEY = 'deckpress.welcomed'
const seenWelcome = () => { try { return !!localStorage.getItem(WELCOME_KEY) } catch { return true } }

export default function DataView({ project, setProject, notify, setTab, setRowIndex, openFile }) {
  const t = useT()
  const fileRef = useRef(null)
  const imgRef = useRef(null)
  const [paste, setPaste] = useState(null)
  const [drag, setDrag] = useState(false)
  const [welcome, setWelcome] = useState(() => !seenWelcome())
  const [menuRef, closeMenu] = useMenu()
  const { columns, rows } = project.data

  const dismissWelcome = () => { setWelcome(false); try { localStorage.setItem(WELCOME_KEY, '1') } catch { /* ignore */ } }

  // Replaces the open deck; Undo brings it back.
  const loadExample = (ex) => {
    closeMenu()
    setProject(ex.build())
    setRowIndex(0)
    setTab('design')
  }

  const applyTable = (table) => {
    setProject((p) => {
      const keep = (c) => (table.columns.includes(c) ? c : '')
      const qty = keep(p.settings.qtyColumn) || table.columns.find((c) => /^(qty|quantity|count|copies|adet)$/i.test(c)) || ''
      const name = keep(p.settings.nameColumn) || table.columns.find((c) => /^(name|title|ad|isim)$/i.test(c)) || ''
      return { ...p, data: table, settings: { ...p.settings, qtyColumn: qty, nameColumn: name } }
    })
    setRowIndex(0)
    notify(t('data_loaded', { n: table.rows.length }), 'ok')
  }

  const onFile = async (file) => {
    if (!file) return
    // A saved project (.json) replaces the whole deck instead of being read as a table.
    if (/\.json$/i.test(file.name) || file.type === 'application/json') { openFile(file); return }
    try {
      applyTable(await parseFile(file))
    } catch (e) {
      notify(t(e.message === 'format' ? 'err_format' : e.message === 'empty' ? 'err_empty' : 'err_read'), 'error')
    }
  }

  const onImages = async (files) => {
    const added = {}
    for (const f of files) {
      if (!f.type.startsWith('image/')) continue
      try { added[f.name] = await prepareImage(f) } catch { notify(`${f.name}: ${t('err_read')}`, 'error') }
    }
    if (Object.keys(added).length) setProject((p) => ({ ...p, images: { ...p.images, ...added } }))
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDrag(false)
    const files = [...(e.dataTransfer?.files || [])]
    const imgs = files.filter((f) => f.type.startsWith('image/'))
    const table = files.find((f) => !f.type.startsWith('image/'))
    if (imgs.length) onImages(imgs)
    if (table) onFile(table)
  }

  const total = expandRows(project).length

  return (
    <section className="view data">
      {welcome && (
        <aside className="tip" aria-labelledby="tip-title">
          <h2 id="tip-title">{t('tip_title')}</h2>
          <ol>
            <li>{t('tip_1')}</li>
            <li>{t('tip_2')}</li>
            <li>{t('tip_3')}</li>
          </ol>
          <button className="small" onClick={dismissWelcome}>{t('tip_ok')}</button>
        </aside>
      )}
      <div className={`drop${columns.length ? ' compact' : ''}${drag ? ' over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}>
        {columns.length === 0 && (
          <div className="drop-text">
            <FanArt />
            <h1>{t('data_title')}</h1>
            <p className="muted">{t('data_intro')}</p>
          </div>
        )}
        <div className="row wrap">
          <button className={columns.length ? '' : 'primary'} onClick={() => fileRef.current?.click()}>{t('choose_file')}</button>
          <button className="ghost" onClick={() => setPaste(paste === null ? '' : null)}>{t('paste_cells')}</button>
          {columns.length > 0 && (
            <details className="menu" ref={menuRef}>
              <summary>{t('examples')}</summary>
              <div className="menu-list examples">
                <p className="muted">{t('examples_hint')}</p>
                {EXAMPLES.map((ex) => (
                  <button key={ex.id} className="ghost" onClick={() => loadExample(ex)}>
                    <b>{t(ex.name)}</b><span className="muted">{t(ex.desc)}</span>
                  </button>
                ))}
              </div>
            </details>
          )}
        </div>
        {columns.length === 0 && (
          <>
            <p className="muted small-note">{t('drop_here')}</p>
            <h2 className="examples-title">{t('examples')}</h2>
            <ul className="example-list">
              {EXAMPLES.map((ex) => (
                <li key={ex.id}>
                  <button onClick={() => loadExample(ex)}><b>{t(ex.name)}</b><span className="muted">{t(ex.desc)}</span></button>
                </li>
              ))}
            </ul>
          </>
        )}
        <input ref={fileRef} type="file" hidden accept=".csv,.tsv,.txt,.xlsx,.json,text/csv,application/json"
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; onFile(f) }} />
        {paste !== null && (
          <div className="paste">
            <textarea rows={6} value={paste} placeholder={t('paste_hint')} onChange={(e) => setPaste(e.target.value)} />
            <button className="primary" disabled={!paste.trim()} onClick={() => {
              try { applyTable(parseDelimited(paste)); setPaste(null) } catch { notify(t('err_empty'), 'error') }
            }}>{t('use_pasted')}</button>
          </div>
        )}
      </div>

      {columns.length > 0 && (
        <div className="panel">
          <div className="row wrap between">
            <h2>{t('rows_count', { n: rows.length })} · {t('cards_count', { n: total })}</h2>
            <div className="row wrap">
              <Field label={t('qty_column')}>
                <select value={project.settings.qtyColumn} onChange={(e) => setProject((p) => ({ ...p, settings: { ...p.settings, qtyColumn: e.target.value } }))}>
                  <option value="">{t('qty_none')}</option>
                  {columns.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label={t('name_column')}>
                <select value={project.settings.nameColumn} onChange={(e) => setProject((p) => ({ ...p, settings: { ...p.settings, nameColumn: e.target.value } }))}>
                  <option value="">—</option>
                  {columns.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
            </div>
          </div>
          <div className="scroll table-wrap">
            <table>
              <thead><tr><th scope="col">#</th>{columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
              <tbody>
                {rows.slice(0, PREVIEW_ROWS).map((r, i) => (
                  <tr key={i} tabIndex={0} onClick={() => { setRowIndex(i); setTab('design') }}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setRowIndex(i); setTab('design') } }}>
                    <td className="muted">{i + 1}</td>
                    {columns.map((c) => <td key={c}>{r[c]}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length > PREVIEW_ROWS && <p className="muted">{t('showing_first', { n: PREVIEW_ROWS })}</p>}
        </div>
      )}

      {(columns.length > 0 || Object.keys(project.images).length > 0) && <details className="panel fold">
        <summary><h2>{t('images_title')}</h2><span className="muted">{Object.keys(project.images).length || ''}</span></summary>
        <p className="muted">{t('images_intro')}</p>
        <div className="row"><button onClick={() => imgRef.current?.click()}>{t('add_images')}</button></div>
        <input ref={imgRef} type="file" hidden multiple accept="image/*"
          onChange={(e) => { const fs = [...(e.target.files || [])]; e.target.value = ''; onImages(fs) }} />
        {Object.keys(project.images).length === 0 ? <p className="muted">{t('no_images')}</p> : (
          <ul className="images">
            {Object.entries(project.images).map(([name, url]) => (
              <li key={name}>
                <img src={url} alt="" />
                <span title={name}>{name}</span>
                <button className="ghost small" onClick={() => setProject((p) => {
                  const images = { ...p.images }
                  delete images[name]
                  return { ...p, images }
                })}>{t('remove')}</button>
              </li>
            ))}
          </ul>
        )}
      </details>}
    </section>
  )
}

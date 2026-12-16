import { useState } from 'react'
import { useT } from '../i18n.js'
import { PAGE_SIZES, expandRows } from '../model.js'
import { exportPdf, exportPngZip, exportTts, pdfLayout } from '../export.js'
import { Field, Num, Progress, Seg } from './ui.jsx'

export default function ExportView({ project, doSave, fileBase, saveProject, openProject }) {
  const t = useT()
  const [pdf, setPdf] = useState({ page: 'a4', bleed: true, cropMarks: true, backs: false, gap: 0, dpi: 300 })
  const [png, setPng] = useState({ dpi: 300, bleed: false })
  const [busy, setBusy] = useState(null)
  const count = expandRows(project).length
  const L = pdfLayout(project, pdf)
  const pages = L.perPage ? Math.ceil(count / L.perPage) * (pdf.backs ? 2 : 1) : 0

  const run = async (key, filename, maker) => {
    if (busy) return
    setBusy({ key, done: 0, total: 1 })
    try {
      await doSave(filename, () => maker((done, total) => setBusy({ key, done, total })))
    } finally { setBusy(null) }
  }

  const prog = (key) => busy?.key === key && <Progress done={busy.done} total={busy.total} label={t('working', { done: busy.done, total: busy.total })} />

  return (
    <section className="view export">
      <div className="export-col">
        <div className="panel">
          <h2>{t('pdf_title')}</h2>
          <p className="muted">{t('pdf_intro')}</p>
          <div className="fields">
            <Field label={t('page')}>
              <select value={pdf.page} onChange={(e) => setPdf({ ...pdf, page: e.target.value })}>
                {Object.entries(PAGE_SIZES).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
              </select>
            </Field>
            <Field label={`${t('gap')} (mm)`}><Num value={pdf.gap} min={0} max={20} onChange={(v) => setPdf({ ...pdf, gap: v })} /></Field>
            <div className="field wide">
              <span>{t('quality')}</span>
              <Seg value={pdf.dpi} onChange={(v) => setPdf({ ...pdf, dpi: v })} options={[[150, t('dpi_150')], [300, t('dpi_300')]]} />
            </div>
            <div className="field wide checks col">
              <label><input type="checkbox" checked={pdf.bleed} onChange={(e) => setPdf({ ...pdf, bleed: e.target.checked })} /> {t('with_bleed')} ({project.settings.bleed} mm)</label>
              <label><input type="checkbox" checked={pdf.cropMarks} onChange={(e) => setPdf({ ...pdf, cropMarks: e.target.checked })} /> {t('crop_marks')}</label>
              <label><input type="checkbox" checked={pdf.backs} onChange={(e) => setPdf({ ...pdf, backs: e.target.checked })} /> {t('backs_pages')}</label>
            </div>
          </div>
          <PageSketch L={L} />
          <p className="big">{L.perPage ? t('layout_info', { per: L.perPage, pages }) : t('too_big')}</p>
          <button className="primary" disabled={!!busy || !count || !L.perPage} onClick={() => run('pdf', `${fileBase}.pdf`, (p) => exportPdf(project, pdf, p))}>{t('make_pdf')}</button>
          {prog('pdf')}
        </div>

        <div className="panel">
          <h2>{t('png_title')}</h2>
          <p className="muted">{t('png_intro')}</p>
          <div className="fields">
            <div className="field wide">
              <span>{t('quality')}</span>
              <Seg value={png.dpi} onChange={(v) => setPng({ ...png, dpi: v })} options={[[150, t('dpi_150')], [300, t('dpi_300')]]} />
            </div>
            <div className="field wide checks">
              <label><input type="checkbox" checked={png.bleed} onChange={(e) => setPng({ ...png, bleed: e.target.checked })} /> {t('with_bleed')}</label>
            </div>
          </div>
          <button disabled={!!busy || !count} onClick={() => run('png', `${fileBase}-png.zip`, (p) => exportPngZip(project, png, p))}>{t('make_png')}</button>
          {prog('png')}
        </div>

        <div className="panel">
          <h2>{t('tts_title')}</h2>
          <p className="muted">{t('tts_intro')}</p>
          <button disabled={!!busy || !count} onClick={() => run('tts', `${fileBase}-tts.zip`, (p) => exportTts(project, p))}>{t('make_tts')}</button>
          {prog('tts')}
        </div>

        <div className="panel">
          <h2>{t('project_title')}</h2>
          <p className="muted">{t('project_intro')}</p>
          <div className="row wrap">
            <button onClick={saveProject}>{t('save_project')}</button>
            <button className="ghost" onClick={openProject}>{t('open_project')}</button>
          </div>
        </div>
      </div>
    </section>
  )
}

// Small drawing of the sheet so the layout is clear before exporting.
function PageSketch({ L }) {
  if (!L.perPage) return null
  const k = 150 / Math.max(L.W, L.H)
  const cells = []
  for (let r = 0; r < L.rows; r++) {
    for (let c = 0; c < L.cols; c++) {
      cells.push(<rect key={`${r}-${c}`} x={(L.x0 + c * (L.cw + L.g)) * k} y={(L.y0 + r * (L.ch + L.g)) * k} width={L.cw * k} height={L.ch * k} rx="1.5" />)
    }
  }
  return (
    <svg className="sheet" width={L.W * k} height={L.H * k} viewBox={`0 0 ${L.W * k} ${L.H * k}`} aria-hidden="true">
      <rect className="paper" x="0" y="0" width={L.W * k} height={L.H * k} />
      {cells}
    </svg>
  )
}

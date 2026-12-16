import { useEffect, useRef, useState } from 'react'
import { useT } from '../i18n.js'
import { cardLabel, cellText } from '../model.js'
import CardCanvas from './CardCanvas.jsx'

const PAGE = 60
const THUMB = 168

export default function CardsView({ project, images, fontsTick, setRowIndex, setTab }) {
  const t = useT()
  const [limit, setLimit] = useState(PAGE)
  const rows = project.data.rows
  const q = project.settings.qtyColumn
  if (!rows.length) {
    return <section className="view"><p className="notice">{t('needs_data')} <button className="link" onClick={() => setTab('data')}>{t('tab_data')} →</button></p></section>
  }
  return (
    <section className="view cards">
      <div className="row wrap between page-head">
        <h1>{t('cards_title')}</h1>
        <p className="muted">{t('click_to_edit')}</p>
      </div>
      <ul className="grid">
        <li className="thumb back">
          <Lazy><CardCanvas project={project} side="back" row={rows[0]} images={images} width={THUMB} fontsTick={fontsTick} /></Lazy>
          <span>{t('back')}</span>
        </li>
        {rows.slice(0, limit).map((r, i) => (
          <li key={i} className="thumb">
            <button onClick={() => { setRowIndex(i); setTab('design') }} aria-label={cardLabel(project, r, i)}>
              <Lazy><CardCanvas project={project} side="front" row={r} images={images} width={THUMB} fontsTick={fontsTick} /></Lazy>
            </button>
            <span>{cardLabel(project, r, i)}{q && cellText(r[q]) && <em> ×{cellText(r[q])}</em>}</span>
          </li>
        ))}
      </ul>
      {rows.length > limit && <div className="row center"><button onClick={() => setLimit(limit + PAGE)}>{t('show_more')}</button></div>}
    </section>
  )
}

// Only draws a card once it scrolls near the screen.
function Lazy({ children }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    if (!('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect() } }, { rootMargin: '300px' })
    io.observe(el)
    return () => io.disconnect()
  }, [seen])
  return <div ref={ref} className="lazy">{seen ? children : null}</div>
}

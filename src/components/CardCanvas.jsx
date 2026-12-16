import { useEffect, useRef } from 'react'
import { renderCard } from '../render.js'

// Draws one card at a given CSS width, sharp on high-density screens.
export default function CardCanvas({ project, side = 'front', row, images, width, withBleed = false, placeholders = false, fontsTick, className }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    if (!c || !width) return
    const b = withBleed ? project.settings.bleed : 0
    const dpr = Math.min(window.devicePixelRatio || 1, 3)
    const scale = (width / (project.settings.w + 2 * b)) * dpr
    renderCard(c, { project, side, row, scale, withBleed, images, placeholders })
  }, [project, side, row, images, width, withBleed, placeholders, fontsTick])
  const b = withBleed ? project.settings.bleed : 0
  const h = (width * (project.settings.h + 2 * b)) / (project.settings.w + 2 * b)
  return <canvas ref={ref} className={className} style={{ width, height: h }} />
}

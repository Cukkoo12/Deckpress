// Small drawings used in the interface: the logo mark, the step icons and the empty-page picture.
// Colours come from the theme, so they follow light and dark.

// Two cards on an ink square, the same picture as the app icon.
export function Mark({ className = 'mark' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" style={{ fill: 'var(--accent)' }} />
      <rect x="17" y="13" width="22" height="31" rx="3" transform="rotate(-12 28 28)" style={{ fill: 'var(--muted)' }} />
      <rect x="26" y="19" width="22" height="31" rx="3" transform="rotate(8 37 35)" style={{ fill: 'var(--on-accent)' }} />
      <circle cx="34" cy="29" r="2.4" style={{ fill: 'var(--accent)' }} />
    </svg>
  )
}

const ICONS = {
  // a table
  data: <><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M9.5 10v9.5" /></>,
  // stacked layers
  design: <><path d="M12 4 3.5 8.5 12 13l8.5-4.5z" /><path d="m3.5 12.5 8.5 4.5 8.5-4.5" /></>,
  // two cards
  cards: <><rect x="4" y="6.5" width="10.5" height="13" rx="2" transform="rotate(-8 9 13)" /><rect x="10" y="4.5" width="10.5" height="13" rx="2" transform="rotate(6 15 11)" /></>,
  // an arrow into a tray
  export: <><path d="M12 4v10M8 10.5l4 4 4-4" /><path d="M4.5 15v2.5A2 2 0 0 0 6.5 19.5h11a2 2 0 0 0 2-2V15" /></>,
}

// Step icons, shown above the label in the bottom bar on phones.
export function TabIcon({ name }) {
  return (
    <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  )
}

// Three cards fanned out, for the page you see before a table is loaded.
export function FanArt() {
  const card = (angle, x, bar) => (
    <g transform={`rotate(${angle} ${x + 30} 92)`}>
      <rect x={x} y="14" width="60" height="84" rx="7" style={{ fill: 'var(--panel)', stroke: 'var(--line)' }} strokeWidth="1.5" />
      <rect x={x + 8} y="22" width="44" height="5" rx="2.5" style={{ fill: bar }} />
      <rect x={x + 8} y="34" width="44" height="30" rx="4" style={{ fill: 'var(--field)' }} />
      <rect x={x + 8} y="72" width="34" height="3.5" rx="1.75" style={{ fill: 'var(--line)' }} />
      <rect x={x + 8} y="80" width="24" height="3.5" rx="1.75" style={{ fill: 'var(--line)' }} />
    </g>
  )
  return (
    <svg className="fan" viewBox="0 0 220 120" aria-hidden="true">
      {card(-14, 28, '#e4572e')}
      {card(14, 132, '#4f8a3a')}
      {card(0, 80, '#2f7fd0')}
    </svg>
  )
}

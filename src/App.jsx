import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { APP_NAME, blankProject, expandRows, normalizeProject, sampleProject } from './model.js'
import { LangContext, makeT } from './i18n.js'
import { loadImages } from './render.js'
import { saveFile } from './save.js'
import { projectBlob } from './export.js'
import { keepStorage, loadStored, saveStored } from './store.js'
import DataView from './components/DataView.jsx'
import DesignView from './components/DesignView.jsx'
import CardsView from './components/CardsView.jsx'
import ExportView from './components/ExportView.jsx'
import { Modal, Toast, useMenu } from './components/ui.jsx'
import { Mark, TabIcon } from './components/art.jsx'

const LANG_KEY = 'deckpress.lang'
const THEME_KEY = 'deckpress.theme'
const THEMES = ['system', 'light', 'dark']
const THEME_ICON = { system: '◐', light: '☀︎', dark: '☾' }
const TAB_NAMES = ['data', 'design', 'cards', 'export']

const MOD = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '') ? '⌘' : 'Ctrl'
// Each line: the keys, then what they do. Keep in step with the key handlers in App and DesignView.
const shortcutList = (t) => [
  [[MOD, 'S'], t('save_project')],
  [[MOD, 'O'], t('open_project')],
  [[MOD, 'Z'], t('undo')],
  [[MOD, 'Y'], t('redo')],
  [['['], t('prev')],
  [[']'], t('next')],
  [['←', '↑', '→', '↓'], t('sc_nudge')],
  [['Shift', '←', '↑', '→', '↓'], t('sc_nudge_big')],
  [[MOD, 'D'], t('duplicate')],
  [['Delete'], t('delete')],
  [['Esc'], t('sc_desel')],
  [['?'], t('sc_help')],
]

function initialTheme() {
  try {
    const s = localStorage.getItem(THEME_KEY)
    if (THEMES.includes(s)) return s
  } catch { /* ignore */ }
  return 'system'
}

function initialLang() {
  try {
    const s = localStorage.getItem(LANG_KEY)
    if (s === 'en' || s === 'tr') return s
  } catch { /* ignore */ }
  return (navigator.language || '').toLowerCase().startsWith('tr') ? 'tr' : 'en'
}

function tabFromHash() {
  const h = location.hash.replace('#', '')
  return TAB_NAMES.includes(h) ? h : null
}

// Reads the project saved in this browser first, then shows the workspace.
export default function App() {
  const [initial, setInitial] = useState(null)
  useEffect(() => {
    let alive = true
    loadStored()
      .then((saved) => (saved ? normalizeProject(saved) : null))
      .catch(() => null)
      .then((p) => { if (alive) setInitial(p || sampleProject()) })
    return () => { alive = false }
  }, [])
  if (!initial) return <div className="splash" aria-busy="true"><Mark /></div>
  return <Workspace initial={initial} />
}

function Workspace({ initial }) {
  const [lang, setLang] = useState(initialLang)
  const [theme, setTheme] = useState(initialTheme)
  const t = useMemo(() => makeT(lang), [lang])
  const [project, setProjectRaw] = useState(initial)
  const [tab, setTabRaw] = useState(() => tabFromHash() || 'data')
  const [past, setPast] = useState([])
  const [future, setFuture] = useState([])
  const [images, setImages] = useState(new Map())
  const [fontsTick, setFontsTick] = useState(0)
  const [rowIndex, setRowIndex] = useState(0)
  const [toast, setToast] = useState(null)
  const [confirmNew, setConfirmNew] = useState(false)
  const [help, setHelp] = useState(false)
  const projRef = useRef(project)
  projRef.current = project
  const openRef = useRef(null)
  const [menuRef, closeMenu] = useMenu()

  const notify = useCallback((msg, kind = 'info') => setToast({ msg, kind, at: Date.now() }), [])

  // record: push the previous state onto the undo stack.
  const setProject = useCallback((updater, { record = true } = {}) => {
    const prev = projRef.current
    const next = typeof updater === 'function' ? updater(prev) : updater
    if (next === prev) return
    if (record) {
      setPast((p) => [...p.slice(-99), prev])
      setFuture([])
    }
    projRef.current = next
    setProjectRaw(next)
  }, [])

  const checkpoint = useCallback(() => {
    setPast((p) => [...p.slice(-99), projRef.current])
    setFuture([])
  }, [])

  const undo = useCallback(() => {
    if (!past.length) return
    const prev = past[past.length - 1]
    setPast(past.slice(0, -1))
    setFuture([projRef.current, ...future].slice(0, 100))
    projRef.current = prev
    setProjectRaw(prev)
  }, [past, future])

  const redo = useCallback(() => {
    if (!future.length) return
    const next = future[0]
    setFuture(future.slice(1))
    setPast([...past, projRef.current])
    projRef.current = next
    setProjectRaw(next)
  }, [past, future])

  const setTab = (name) => {
    setTabRaw(name)
    try { history.replaceState(null, '', `#${name}`) } catch { /* ignore */ }
  }

  useEffect(() => {
    const onHash = () => { const h = tabFromHash(); if (h) setTabRaw(h) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // 'system' follows the device; light and dark override it. The choice is remembered.
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'system') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', theme)
    try { localStorage.setItem(THEME_KEY, theme) } catch { /* ignore */ }
  }, [theme])

  useEffect(() => { try { localStorage.setItem(LANG_KEY, lang) } catch { /* ignore */ } document.documentElement.lang = lang }, [lang])

  // Decode images whenever the set changes.
  useEffect(() => {
    let alive = true
    loadImages(project.images).then((m) => alive && setImages(m))
    return () => { alive = false }
  }, [project.images])

  // Redraw once web fonts arrive so canvas text uses them.
  useEffect(() => {
    if (!document.fonts) return
    const specs = ['Inter', 'Merriweather', 'Cinzel', 'Bangers', 'JetBrains Mono']
      .flatMap((f) => [`400 16px "${f}"`, `700 16px "${f}"`, `italic 400 16px "${f}"`])
    Promise.allSettled(specs.map((s) => document.fonts.load(s))).then(() => setFontsTick((n) => n + 1))
  }, [])

  // Autosave to this browser.
  // Waits for a pause in editing, skips a project that is exactly what was loaded,
  // and writes at once when the page is hidden or closed so the last edit is kept.
  const [autosaveOff, setAutosaveOff] = useState(false)
  const savedRef = useRef(initial)
  const flush = useCallback(async () => {
    const p = projRef.current
    if (p === savedRef.current) return
    try {
      await saveStored(p)
      savedRef.current = p
      setAutosaveOff(false)
      keepStorage()
    } catch { setAutosaveOff(true) }
  }, [])
  useEffect(() => {
    const id = setTimeout(flush, 700)
    return () => clearTimeout(id)
  }, [project, flush])
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') flush() }
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', flush)
    return () => { document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', flush) }
  }, [flush])

  // Keyboard shortcuts. The handler reads the latest state from a ref, so it is set up once.
  const live = useRef({})
  useEffect(() => {
    const onKey = (e) => {
      const k = live.current
      const mod = e.ctrlKey || e.metaKey
      const key = e.key.toLowerCase()
      // Save and open work even while typing in a field.
      if (mod && !e.shiftKey && key === 's') { e.preventDefault(); k.saveProject(); return }
      if (mod && !e.shiftKey && key === 'o') { e.preventDefault(); openRef.current?.click(); return }
      const tag = (e.target.tagName || '').toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return
      if (document.querySelector('.modal')) return // a dialog handles its own keys
      if (mod && key === 'z' && !e.shiftKey) { e.preventDefault(); k.undo() }
      else if (mod && (key === 'y' || (key === 'z' && e.shiftKey))) { e.preventDefault(); k.redo() }
      else if (!mod && !e.altKey && e.key === '?') { e.preventDefault(); setHelp(true) }
      else if (!mod && !e.altKey && (e.key === '[' || e.key === ']') && k.tab === 'design') {
        e.preventDefault()
        k.setRowIndex(Math.min(k.rows.length - 1, Math.max(0, k.rowIndex + (e.key === ']' ? 1 : -1))))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const rows = project.data.rows
  live.current = { tab, rows, rowIndex, setRowIndex, saveProject: () => saveProject(), undo, redo }

  useEffect(() => { document.title = `${project.name || 'Deck'} · ${APP_NAME}` }, [project.name])

  // Arrow keys move between the steps, like any tab list.
  const onTabKey = (e) => {
    const i = TAB_NAMES.indexOf(tab)
    const to = { ArrowRight: (i + 1) % TAB_NAMES.length, ArrowLeft: (i + TAB_NAMES.length - 1) % TAB_NAMES.length, Home: 0, End: TAB_NAMES.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    setTab(TAB_NAMES[to])
    document.getElementById(`tab-${TAB_NAMES[to]}`)?.focus()
  }
  useEffect(() => { if (rowIndex >= rows.length) setRowIndex(Math.max(0, rows.length - 1)) }, [rows.length, rowIndex])

  const doSave = async (filename, blobOrMaker) => {
    try {
      const blob = typeof blobOrMaker === 'function' ? await blobOrMaker() : blobOrMaker
      const res = await saveFile(filename, blob)
      notify(res === 'declined' ? t('declined') : t('saved_ok', { name: filename }), res === 'declined' ? 'info' : 'ok')
      return res
    } catch (e) {
      const m = e?.message
      if (m === 'busy') notify(t('err_busy'), 'error')
      else if (m === 'host') notify(t('err_host'), 'error')
      else if (m === 'wait') notify(t('err_wait'), 'error')
      else if (m === 'no_cards') notify(t('no_cards'), 'error')
      else if (m === 'too_big') notify(t('too_big'), 'error')
      else notify(t('err_generic', { msg: m || '?' }), 'error')
      return 'error'
    }
  }

  const fileBase = (project.name || 'deck').replace(/[\\/:*?"<>|]+/g, '').trim() || 'deck'
  const saveProject = () => doSave(`${fileBase}.deck.json`, projectBlob(project))

  const openProject = async (file) => {
    try {
      const p = normalizeProject(JSON.parse(await file.text()))
      setProject(p)
      setRowIndex(0)
      notify(t('data_loaded', { n: p.data.rows.length }), 'ok')
    } catch { notify(t('err_project'), 'error') }
  }

  const ctx = { project, setProject, checkpoint, images, fontsTick, rowIndex, setRowIndex, notify, doSave, setTab, fileBase, openFile: openProject }
  const cardCount = expandRows(project).length

  return (
    <LangContext.Provider value={{ lang, t }}>
      <div className="app">
        <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>{t('skip')}</a>
        <header className="top">
          <div className="brand"><Mark /><b>{APP_NAME}</b></div>
          <nav className="tabs" role="tablist" onKeyDown={onTabKey}>
            {TAB_NAMES.map((name) => (
              <button key={name} id={`tab-${name}`} role="tab" aria-selected={tab === name} aria-controls="panel" tabIndex={tab === name ? 0 : -1}
                className={tab === name ? 'on' : ''} onClick={() => setTab(name)}>
                <TabIcon name={name} />
                {t(`tab_${name}`)}
                {name === 'cards' && rows.length > 0 && <span className="count">{cardCount}</span>}
              </button>
            ))}
          </nav>
          <input className="deckname" aria-label={t('project_name')} value={project.name}
            onFocus={checkpoint}
            onChange={(e) => setProject((p) => ({ ...p, name: e.target.value }), { record: false })} />
          <div className="actions">
            <button className="ghost icon" onClick={undo} disabled={!past.length} title={t('undo')} aria-label={t('undo')}>↶</button>
            <button className="ghost icon" onClick={redo} disabled={!future.length} title={t('redo')} aria-label={t('redo')}>↷</button>
            <details className="menu" ref={menuRef}>
              <summary>{t('file')}</summary>
              <div className="menu-list">
                <button className="ghost" onClick={() => { closeMenu(); setConfirmNew(true) }}>{t('new')}</button>
                <button className="ghost" onClick={() => { closeMenu(); openRef.current?.click() }}>{t('open')}</button>
                <button className="ghost" onClick={() => { closeMenu(); saveProject() }}>{t('save')}</button>
                <button className="ghost" onClick={() => { closeMenu(); setHelp(true) }}>{t('shortcuts')}</button>
              </div>
            </details>
            <button className="ghost icon theme"
              title={`${t('theme')}: ${t(`theme_${theme}`)}`} aria-label={`${t('theme')}: ${t(`theme_${theme}`)}`}
              onClick={() => setTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length])}>{THEME_ICON[theme]}</button>
            <button className="ghost lang" onClick={() => setLang(lang === 'en' ? 'tr' : 'en')} lang={lang === 'en' ? 'tr' : 'en'} aria-label={t('lang_to')}>{lang === 'en' ? 'TR' : 'EN'}</button>
          </div>
          <input ref={openRef} type="file" accept=".json,application/json" hidden
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) openProject(f) }} />
        </header>

        {autosaveOff && <div className="banner" role="alert">{t('autosave_off')}</div>}

        <main id="main" tabIndex={-1}>
          <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
            {tab === 'data' && <DataView {...ctx} />}
            {tab === 'design' && <DesignView {...ctx} />}
            {tab === 'cards' && <CardsView {...ctx} />}
            {tab === 'export' && <ExportView {...ctx} saveProject={saveProject} openProject={() => openRef.current?.click()} />}
          </div>
        </main>

        <footer className="foot">{t('local_note')} · {APP_NAME} {typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev'}</footer>

        {confirmNew && (
          <Modal label={t('new')} onClose={() => setConfirmNew(false)}>
            <p>{t('confirm_new')}</p>
            <div className="row end">
              <button className="ghost" onClick={() => setConfirmNew(false)}>{t('cancel')}</button>
              <button className="primary" onClick={() => { setProject(blankProject()); setRowIndex(0); setConfirmNew(false); setTab('data') }}>{t('yes')}</button>
            </div>
          </Modal>
        )}
        {help && (
          <Modal label={t('shortcuts')} onClose={() => setHelp(false)}>
            <h2>{t('shortcuts')}</h2>
            <dl className="keys">
              {shortcutList(t).map(([keys, what]) => (
                <div key={what}><dt>{keys.map((k) => <kbd key={k}>{k}</kbd>)}</dt><dd>{what}</dd></div>
              ))}
            </dl>
            <div className="row end"><button onClick={() => setHelp(false)}>{t('close')}</button></div>
          </Modal>
        )}
        <Toast toast={toast} onDone={() => setToast(null)} />
      </div>
    </LangContext.Provider>
  )
}

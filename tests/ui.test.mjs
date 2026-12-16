import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { File as NodeFile } from 'node:buffer' // jsdom's File has no .text()
import { build } from 'esbuild'
import { setupDom } from './setup-dom.mjs'

const { window } = setupDom()
const errors = []
window.addEventListener('error', (e) => errors.push(e.error || e.message))
const origError = console.error
console.error = (...a) => { errors.push(a.join(' ')); origError(...a) }

const out = fileURLToPath(new URL('./out/ui.bundle.mjs', import.meta.url))
await build({
  entryPoints: [fileURLToPath(new URL('./ui-entry.jsx', import.meta.url))],
  bundle: true, format: 'esm', platform: 'browser', outfile: out, jsx: 'automatic', logLevel: 'error',
  define: { 'process.env.NODE_ENV': '"development"' },
})
const { App, createRoot, act, createElement } = await import(pathToFileURL(out).href)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const $ = (sel) => document.querySelector(sel)
const $$ = (sel) => [...document.querySelectorAll(sel)]
const byText = (sel, text) => $$(sel).find((el) => el.textContent.trim().includes(text))
const click = async (el) => { assert.ok(el, 'element exists'); await act(async () => { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })) }); await act(() => sleep(20)) }

after(() => { window.close(); setTimeout(() => process.exit(process.exitCode || 0), 50) })
window.claude = undefined

test('app renders, every tab works, editing and export run without errors', async () => {
  const root = createRoot($('#root'))
  await act(async () => { root.render(createElement(App)) })
  await act(() => sleep(50))
  assert.match($('.brand b').textContent, /Deckpress/)
  assert.ok($('table'), 'sample data table shows')
  assert.ok($('.tip'), 'first visit shows the short guide')
  await click($('.tip button'))
  assert.equal($('.tip'), null)
  assert.equal(localStorage.getItem('deckpress.welcomed'), '1', 'and it stays dismissed')

  // Turkish toggle
  await click($('.lang'))
  assert.ok(byText('.tabs button', 'Tasarım'))
  await click($('.lang'))

  // Theme button cycles system -> light -> dark -> system and remembers the choice
  const html = document.documentElement
  assert.equal(html.getAttribute('data-theme'), null, 'starts on system')
  await click($('.theme'))
  assert.equal(html.getAttribute('data-theme'), 'light')
  assert.equal(localStorage.getItem('deckpress.theme'), 'light')
  assert.match($('.theme').getAttribute('aria-label'), /Theme: Light/)
  await click($('.theme'))
  assert.equal(html.getAttribute('data-theme'), 'dark')
  await click($('.theme'))
  assert.equal(html.getAttribute('data-theme'), null)
  assert.equal(localStorage.getItem('deckpress.theme'), 'system')

  // Design tab
  await click(byText('.tabs button', 'Design'))
  assert.ok($('.stage canvas'), 'stage canvas')
  const boxes = $$('.lbox')
  assert.equal(boxes.length, 10)
  await click(byText('.layers .lname', 'Rules'))
  assert.ok($('.inspector textarea'))
  assert.equal($('.inspector textarea').value, '{{text}}')
  // insert a field chip
  await click(byText('.chip', 'cost'))
  assert.equal($('.inspector textarea').value, '{{text}}{{cost}}')
  // undo it
  await click($('button[aria-label="Undo"]'))
  assert.equal($('.inspector textarea').value, '{{text}}')
  // add a layer of each kind
  for (const name of ['Text', 'Image', 'Box', 'Circle']) await click(byText('.addbar button', name))
  assert.equal($$('.lbox').length, 14)
  // drag the selected layer with pointer events
  const sel = $('.lbox.sel')
  const before = sel.style.left
  await act(async () => {
    sel.dispatchEvent(new window.MouseEvent('pointerdown', { bubbles: true, clientX: 10, clientY: 10 }))
    window.dispatchEvent(new window.MouseEvent('pointermove', { clientX: 60, clientY: 40 }))
    window.dispatchEvent(new window.MouseEvent('pointerup', {}))
  })
  await act(() => sleep(20))
  assert.notEqual($('.lbox.sel').style.left, before, 'layer moved')
  // rules panel and next card
  await click(byText('.rules button', 'Add rule'))
  assert.equal($$('.rule').length, 7)
  await click($('button[aria-label="Next card"]'))
  assert.match($('.rownav').textContent, /Card 2 of 9/)
  // back side
  await click(byText('.stage-bar button', 'Back'))
  assert.equal($$('.lbox').length, 3)

  // Cards tab
  await click(byText('.tabs button', 'Cards'))
  assert.equal($$('.thumb').length, 10)

  // Export tab: PDF through the fallback download link
  await click(byText('.tabs button', 'Export'))
  assert.match($('.big').textContent, /8 cards per page, 2 pages/)
  const anchorClicks = []
  window.HTMLAnchorElement.prototype.click = function () { anchorClicks.push(this.download) }
  await click(byText('button', 'Make PDF'))
  for (let i = 0; i < 100 && anchorClicks.length < 1; i++) await act(() => sleep(50))
  await click(byText('button', 'Make TTS deck'))
  for (let i = 0; i < 100 && anchorClicks.length < 2; i++) await act(() => sleep(50))
  await click(byText('button', 'Save project'))
  assert.deepEqual(anchorClicks, ['Elements sample.pdf', 'Elements sample-tts.zip', 'Elements sample.deck.json'])

  // Data tab: paste new data
  await click(byText('.tabs button', 'Data'))
  await click(byText('button', 'Paste cells'))
  const ta = $('.paste textarea')
  await act(async () => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set
    setter.call(ta, 'name\tqty\nA\t2\nB\t1')
    ta.dispatchEvent(new window.Event('input', { bubbles: true }))
  })
  await click(byText('button', 'Use these rows'))
  assert.match($('.panel h2').textContent, /2 rows · 3 cards/)

  // New project
  await click(byText('.top button', 'New'))
  await click(byText('.modal button', 'Yes'))
  assert.equal($('table'), null)
  await click(byText('.tabs button', 'Design'))
  assert.ok($('.notice'))

  // A saved project dropped or chosen on the Data page opens as a project, not as a table
  await click(byText('.tabs button', 'Data'))
  const saved = JSON.stringify({ name: 'From file', front: { bg: '#fff', layers: [] }, data: { columns: ['a'], rows: [{ a: '1' }, { a: '2' }, { a: '3' }] } })
  const input = $('input[type=file][accept*=csv]')
  Object.defineProperty(input, 'files', { configurable: true, value: [new NodeFile([saved], 'x.deck.json', { type: 'application/json' })] })
  await act(async () => { input.dispatchEvent(new window.Event('change', { bubbles: true })) })
  await act(() => sleep(50))
  assert.equal($('.deckname').value, 'From file')
  assert.match($('.panel h2').textContent, /3 rows/)

  // Examples menu replaces the deck with a ready-made one and opens the design
  $('.drop .menu').open = true
  await click(byText('.menu-list.examples button', 'Quest cards'))
  assert.equal($('.deckname').value, 'Quest cards sample')
  assert.ok($('.stage canvas'), 'design tab opened')
  assert.equal(document.title, 'Quest cards sample · Deckpress')

  // Keyboard: ] for the next card, arrows on the tabs, ? for the shortcut list, Esc to close it, Ctrl+S to save
  const key = (target, k, extra = {}) => act(async () => { target.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra })) })
  assert.match($('.rownav').textContent, /Card 1 of 10/)
  await key(document.body, ']')
  assert.match($('.rownav').textContent, /Card 2 of 10/)
  await key(document.body, '[')
  assert.match($('.rownav').textContent, /Card 1 of 10/)
  assert.equal($('#tab-design').getAttribute('aria-selected'), 'true')
  assert.equal($('#tab-design').tabIndex, 0)
  assert.equal($('#tab-cards').tabIndex, -1)
  await key($('#tab-design'), 'ArrowRight')
  assert.equal($('#tab-cards').getAttribute('aria-selected'), 'true', 'arrow key moves to the next tab')
  assert.equal($('#panel').getAttribute('aria-labelledby'), 'tab-cards')
  await key(document.body, '?')
  assert.ok($('.modal [role=dialog]'), 'shortcut list opens')
  assert.ok($$('.modal kbd').length >= 10)
  assert.ok($('.modal').contains(document.activeElement), 'focus moves into the dialog')
  await key(document.body, 'Escape')
  assert.equal($('.modal'), null, 'Escape closes it')
  const savedBefore = anchorClicks.length
  await key(document.body, 's', { ctrlKey: true })
  for (let i = 0; i < 100 && anchorClicks.length === savedBefore; i++) await act(() => sleep(50))
  assert.equal(anchorClicks.at(-1), 'Quest cards sample.deck.json', 'Ctrl+S saves the project file')

  // Close button of the language switch speaks the target language
  assert.equal($('.lang').getAttribute('aria-label'), 'Türkçe')

  await act(async () => root.unmount())
  const real = errors.filter((e) => !String(e).includes('not wrapped in act'))
  assert.deepEqual(real, [])
})

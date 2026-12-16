// Minimal browser environment for tests: jsdom for the DOM and
// @napi-rs/canvas for real 2D drawing, PNG/JPEG encoding and images.
import { JSDOM } from 'jsdom'
import { createCanvas, Image as NapiImage } from '@napi-rs/canvas'

export function setupDom() {
  const dom = new JSDOM('<!DOCTYPE html><html><body><div id="root"></div></body></html>', { url: 'https://example.test/', pretendToBeVisual: true })
  const { window } = dom
  const backing = new WeakMap()
  const getBacking = (el) => {
    let n = backing.get(el)
    if (!n) { n = createCanvas(el.width || 1, el.height || 1); backing.set(el, n) }
    if (n.width !== el.width) n.width = el.width
    if (n.height !== el.height) n.height = el.height
    return n
  }
  window.HTMLCanvasElement.prototype.getContext = function () { return getBacking(this).getContext('2d') }
  window.HTMLCanvasElement.prototype.toBlob = function (cb, type = 'image/png', q = 0.92) {
    const n = getBacking(this)
    const buf = type === 'image/jpeg' ? n.encodeSync('jpeg', Math.round(q * 100)) : n.encodeSync('png')
    setTimeout(() => cb(new Blob([buf], { type })), 0)
  }
  window.HTMLCanvasElement.prototype.toDataURL = function (type = 'image/png') {
    const n = getBacking(this)
    return n.toDataURL(type)
  }
  // drawImage of a jsdom canvas onto a napi context: hand over the backing canvas.
  const proto = Object.getPrototypeOf(createCanvas(1, 1).getContext('2d'))
  const draw = proto.drawImage
  proto.drawImage = function (src, ...args) {
    if (src && backing.has(src)) src = backing.get(src)
    return draw.call(this, src, ...args)
  }
  class TestImage extends NapiImage {
    set src(v) {
      const m = /^data:[^;]+;base64,(.*)$/.exec(v)
      this._ready = new Promise((resolve, reject) => { this.onload = resolve; this.onerror = reject })
      super.src = m ? Buffer.from(m[1], 'base64') : v
    }
    get src() { return '' }
    async decode() { if (!this.width) await this._ready; if (!this.width) throw new Error('decode') }
    get naturalWidth() { return this.width }
    get naturalHeight() { return this.height }
  }
  window.Image = TestImage
  window.ResizeObserver = class { constructor(cb) { this.cb = cb } observe() { this.cb([]) } disconnect() {} }
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} })
  window.URL.createObjectURL = () => 'blob:test'
  window.URL.revokeObjectURL = () => {}
  for (const k of ['window', 'document', 'navigator', 'HTMLElement', 'HTMLCanvasElement', 'Image', 'ResizeObserver', 'localStorage', 'location', 'history', 'Node', 'Event', 'MouseEvent', 'KeyboardEvent', 'requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle']) {
    try { globalThis[k] = window[k] } catch { Object.defineProperty(globalThis, k, { value: window[k], configurable: true }) }
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  return { dom, window, createCanvas }
}

// Saves a generated file. Inside a claude.ai page downloads go through the
// host's `downloads` capability; everywhere else a normal link download is used.
let hostPromise = null

function getHost() {
  if (hostPromise) return hostPromise
  const use = typeof window !== 'undefined' && window.claude && window.claude.use
  if (typeof use !== 'function') return Promise.resolve(null)
  hostPromise = use('downloads').catch(() => null)
  return hostPromise
}
// Start asking early; the answer can take a while to arrive.
try { getHost() } catch { /* ignore */ }

const withTimeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(undefined), ms))])

export async function saveFile(filename, data) {
  const blob = data instanceof Blob ? data : new Blob([data])
  const host = await withTimeout(getHost(), 8000)
  if (host === undefined) throw new Error('wait')
  if (host) {
    try {
      await host.save({ filename, data: blob })
      return 'saved'
    } catch (e) {
      if (e && e.code === 'declined') return 'declined'
      if (e && e.code === 'rate_limited') throw new Error('busy')
      if (e && e.code === 'host_unavailable') throw new Error('host')
      throw new Error(e?.message || 'save failed')
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
  return 'saved'
}

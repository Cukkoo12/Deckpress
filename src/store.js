// Keeps the working project in this browser between visits.
// IndexedDB holds big projects (decks with art can be tens of MB); localStorage
// is only a fallback for browsers where IndexedDB is missing or blocked, and the
// place older versions saved to, so existing work is picked up and moved over.
const DB_NAME = 'deckpress'
const STORE = 'kv'
const KEY = 'project'
const LEGACY_KEY = 'deckpress.project.v1'

let dbPromise = null
function openDb() {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('no indexedDB')); return }
    let req
    try { req = indexedDB.open(DB_NAME, 1) } catch (e) { reject(e); return }
    req.onupgradeneeded = () => { req.result.createObjectStore(STORE) }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error || new Error('open failed'))
    req.onblocked = () => reject(new Error('blocked'))
  }).catch((e) => { dbPromise = null; throw e })
  return dbPromise
}

function run(db, mode, fn) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode)
    const result = fn(tx.objectStore(STORE))
    tx.oncomplete = () => resolve(result?.result)
    tx.onerror = () => reject(tx.error || new Error('transaction failed'))
    tx.onabort = () => reject(tx.error || new Error('transaction aborted'))
  })
}

function readLegacy() {
  try {
    const raw = localStorage.getItem(LEGACY_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

// Returns the saved project object, or null when there is none.
export async function loadStored() {
  try {
    const db = await openDb()
    const found = await run(db, 'readonly', (s) => s.get(KEY))
    if (found) return found
  } catch { /* fall through to localStorage */ }
  return readLegacy()
}

// Saves the project; throws when the browser refuses (for example, out of space).
export async function saveStored(project) {
  let db
  try { db = await openDb() } catch { db = null }
  if (db) {
    await run(db, 'readwrite', (s) => s.put(project, KEY))
    try { localStorage.removeItem(LEGACY_KEY) } catch { /* ignore */ }
    return 'indexeddb'
  }
  localStorage.setItem(LEGACY_KEY, JSON.stringify(project))
  return 'localstorage'
}

// Asks the browser not to clear our data when space runs low. Harmless if refused.
export function keepStorage() {
  try { navigator.storage?.persist?.() } catch { /* ignore */ }
}

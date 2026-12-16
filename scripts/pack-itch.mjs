// Packs the single-file build for itch.io and for a download:
//   npm run pack:itch
// Writes release/deckpress-<version>-html5.zip (index.html at the top, for "HTML" uploads)
// and release/deckpress-<version>-offline.zip (the same file plus a short note, to download).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import JSZip from 'jszip'

const html = 'dist-single/index.html'
if (!existsSync(html)) { console.error('Run `npm run build:single` first.'); process.exit(1) }
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
mkdirSync('release', { recursive: true })

const page = readFileSync(html)
const write = async (name, files) => {
  const zip = new JSZip()
  for (const [file, data] of Object.entries(files)) zip.file(file, data)
  const out = `release/${name}`
  writeFileSync(out, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 9 } }))
  console.log('wrote', out)
}

await write(`deckpress-${version}-html5.zip`, { 'index.html': page })
await write(`deckpress-${version}-offline.zip`, {
  'index.html': page,
  'README.txt': [
    `Deckpress ${version}`,
    '',
    'Open index.html in a web browser. Nothing is installed and nothing is uploaded:',
    'your table, your design and your pictures stay on your computer.',
    '',
    'Load a table (CSV or Excel), design one card, then print a PDF or export images.',
    'The card fonts are fetched from the web when you are online; offline, similar',
    'system fonts are used instead.',
    '',
    'Your work is kept in the browser between visits. Use File > Save to keep a project file.',
    '',
  ].join('\n'),
})

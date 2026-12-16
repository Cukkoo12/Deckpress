import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build` makes a normal static site in dist/.
// `npm run build:single` makes one self-contained index.html in dist-single/
// that works offline and can be opened straight from disk.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [react(), viteSingleFile()] : [react()],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist' },
  // Escape non-ASCII characters in the bundle so the single HTML file is plain ASCII.
  esbuild: { charset: 'ascii' },
}))

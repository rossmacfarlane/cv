import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { cvData } from './src/data/cvData.js'
import { cvText } from './src/utils/cvText.js'

// The CV as plain text at /cv/cv.txt, for `curl`.
const cvTextFile = () => ({
  name: 'cv-text',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'cv.txt', source: cvText(cvData) })
  },
  configureServer(server) {
    server.middlewares.use('/cv/cv.txt', (req, res) => {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      res.end(cvText(cvData))
    })
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cvTextFile()],
  base: '/cv/', // GitHub Pages base path - update if using different repo name
  build: {
    rollupOptions: {
      // Two pages: the classic CV and the creative "Play" version
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        play: fileURLToPath(new URL('./play/index.html', import.meta.url)),
        terminal: fileURLToPath(new URL('./terminal/index.html', import.meta.url)),
        // GitHub Pages shows 404.html for any address that doesn't exist.
        notFound: fileURLToPath(new URL('./404.html', import.meta.url)),
      },
    },
  },
})

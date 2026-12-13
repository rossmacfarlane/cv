import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/cv/', // GitHub Pages base path - update if using different repo name
  build: {
    rollupOptions: {
      // Two pages: the classic CV and the creative "Play" version
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        play: fileURLToPath(new URL('./play/index.html', import.meta.url)),
        // GitHub Pages shows 404.html for any address that doesn't exist.
        notFound: fileURLToPath(new URL('./404.html', import.meta.url)),
      },
    },
  },
})

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { askApi } from './server/vitePlugin'

export default defineConfig({
  // Set BASE_PATH when hosting under a sub-folder, e.g. /repo-name/ on GitHub Pages.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), askApi()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})

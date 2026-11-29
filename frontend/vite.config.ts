/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // A cold full-suite run renders every section of the real page: 5s is too tight on a slow CI box.
    testTimeout: 15_000,
    // Half the cores, not vitest's default of all but one: the jsdom tests are CPU-bound, so extra
    // workers only slow each other down (on 16 cores the long admin typing flows went from 4s alone
    // to over 15s with 15 workers, while 8 workers ran the whole suite no slower).
    maxWorkers: '50%',
    // Stylesheets stay out of jsdom; only ?raw imports keep their text, so a test can check a CSS rule.
    css: { include: [/\.css\?raw$/] },
    // Pinned so a developer's own frontend/.env or .env.local (e.g. pointing at another backend)
    // can never change what the tests expect.
    env: {
      VITE_API_BASE_URL: 'http://localhost:8000',
      VITE_TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
    },
  },
})

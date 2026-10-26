import { defineConfig, devices } from '@playwright/test'

// Functional end-to-end tests of the landing page and the notch demo. Run `npm run build` first: they test out/.
export default defineConfig({
  testDir: 'e2e',
  testMatch: /notch\.spec\.ts/,
  workers: 1,
  reporter: 'list',
  use: { ...devices['Desktop Chrome'], baseURL: 'http://127.0.0.1:4173', viewport: { width: 1280, height: 720 } },
  webServer: { command: 'node scripts/serve-out.js 4173', url: 'http://127.0.0.1:4173', reuseExistingServer: true },
})

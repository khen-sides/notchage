import { defineConfig, devices } from '@playwright/test'

// Records the demo video: a real Chromium window driving /demo. See e2e/record-demo.spec.ts.
export default defineConfig({
  testDir: 'e2e',
  testMatch: /record-demo\.spec\.ts/,
  workers: 1,
  reporter: 'list',
  timeout: 180_000,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://127.0.0.1:4174',
    viewport: { width: 1280, height: 720 },
    video: { mode: 'on', size: { width: 1280, height: 720 } },
  },
  webServer: { command: 'node scripts/serve-out.js 4174', url: 'http://127.0.0.1:4174', reuseExistingServer: true },
})

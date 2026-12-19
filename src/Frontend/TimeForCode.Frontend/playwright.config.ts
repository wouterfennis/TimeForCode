import { defineConfig } from '@playwright/test'

/**
 * Browser tests against a running local stack (`scripts/start-local.ps1`). The tests bring no data and never call the seeder.
 * They run on demand with `npm run test:e2e`, never in the pull-request workflow (docs/current/testing.md).
 */
export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts',
  forbidOnly: true,
  reporter: 'list',
  use: {
    // The BFF of the compose stack serves the SPA; point E2E_BASE_URL elsewhere to test another instance.
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:8084',
    // Playwright's own Chromium by default; PW_CHANNEL=chrome uses the installed Chrome instead.
    channel: process.env.PW_CHANNEL,
    trace: 'retain-on-failure',
  },
})

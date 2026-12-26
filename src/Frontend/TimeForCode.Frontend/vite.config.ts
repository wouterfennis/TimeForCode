/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// TODO(#262): remove with dev:mock once the seeder gives the local stack enough projects.
/** Set by `npm run dev:mock` (scripts/dev-mock.mjs): every proxied route then goes to its sample API instead of the stack. */
const mockApi = process.env.MOCK_API_URL

export default defineConfig({
  plugins: [react()],
  // The `@/` alias comes from `paths` in tsconfig.app.json, so it is defined once.
  resolve: { tsconfigPaths: true },
  build: {
    // The BFF's CSP (`default-src 'self'`) blocks `data:` URLs, so never inline assets.
    assetsInlineLimit: 0,
    rolldownOptions: {
      output: {
        // React in its own file: it changes rarely, so browsers keep it cached across releases, and the size budget
        // (.size-limit.json) can measure the app without it.
        codeSplitting: { groups: [{ name: 'react', test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/ }] },
      },
    },
  },
  server: {
    // Same route as the BFF in the image: /api/donation/v1/Project -> the local Donation API's /api/v1/Project.
    proxy: {
      // The BFF owns the sign-in, the session status and the sign-out; the dev server forwards them to the local stack.
      '/bff': mockApi ?? 'http://localhost:8084',
      // Trailing slash as in the BFF's route `/api/donation/{**rest}`, so `/api/donationfoo` is not proxied.
      '/api/donation/': {
        target: mockApi ?? 'http://localhost:8082',
        rewrite: (path) => path.replace(/^\/api\/donation\//, '/api/'),
      },
      '/api/reporting/': {
        target: mockApi ?? 'http://localhost:8083',
        rewrite: (path) => path.replace(/^\/api\/reporting\//, '/api/'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    // Vitest replaces CSS with an empty file by default; the token tests read the real values.
    css: true,
    setupFiles: ['./tests/setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', 'src/api/*.d.ts', 'src/**/*.test.{ts,tsx}'],
      // lcov paths are relative to the repository root, where the SonarCloud scan runs.
      reporter: ['text', ['lcov', { projectRoot: '../../..' }]],
    },
  },
})

# TimeForCode front-end

React single-page application for TimeForCode ([ADR-012](../../../docs/reference/adr/0012-react-spa-frontend.md)). Stack, folder layout and testing strategy: [docs/frontend/architecture.md](../../../docs/frontend/architecture.md).

## Prerequisites

Node 26, as pinned in `.nvmrc` (`nvm use` picks it up). `npm install` refuses other major versions (`engine-strict`).

## Scripts

Run from this folder:

| Command | What it does |
| --- | --- |
| `npm ci` | Install the exact dependencies from `package-lock.json` |
| `npm run dev` | Start the Vite dev server; it forwards `/api/donation/*` to the Donation API on `localhost:8082` (see [Dev server against the local stack](../../../docs/frontend/architecture.md#dev-server-against-the-local-stack)) |
| `npm run dev:mock` | The dev server with a sample API (30 projects, home totals, signed out) instead of the local stack; no containers needed. Temporary: removed with the seeder of #262 |
| `npm run generate:api` | Regenerate `src/api/{donation,authorization,reporting}.d.ts` from the OpenAPI snapshots (needs network for `npx` the first time) |
| `npm run check:api` | Regenerate and fail if the committed types differ (CI runs this) |
| `npm run verify` | Run every check in order: `check:api`, lint, type-check, tests and build |
| `npm run lint` | Lint the code with oxlint and the CSS with Stylelint; warnings fail the check |
| `npm run typecheck` | Type-check with `tsc` in strict mode |
| `npm test` | Run the Vitest component tests once (`npm run test:watch` to watch) |
| `npm run test:coverage` | Run the tests with coverage; writes `coverage/lcov.info` for SonarCloud |
| `npm run size` | Build first; reports the gzipped size of React, the first load and each page, and fails above the 100 kB budget (`.size-limit.json`) |
| `npm run test:lighthouse` | Check the Lighthouse budgets (speed on a phone) against the running local stack (see [Lighthouse budgets](../../../docs/current/testing.md#lighthouse-budgets-front-end)) |
| `npm run benchmark` | Measure bundle sizes and Lighthouse on the built `dist/` (run `npm run build` first) and write the numbers CI charts to `.benchmark/` (see [Performance history](../../../docs/current/testing.md#performance-history-front-end)) |
| `npm run test:e2e` | Run the Playwright browser tests against the running local stack (see [Browser E2E tests](../../../docs/current/testing.md#browser-e2e-tests-front-end)) |
| `npm run build` | Type-check and build to `dist/` |

The pull request workflow runs `npm ci --ignore-scripts`, lint, type-check, `test:coverage` and build.

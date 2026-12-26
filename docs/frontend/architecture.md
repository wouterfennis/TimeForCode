# Technical Architecture

Status: Target

This document describes how the new front-end is built and how it talks to the backend. The decision record is [ADR-012](../reference/adr/0012-react-spa-frontend.md).

---

## Stack

| Concern | Choice | Reason |
| --- | --- | --- |
| Runtime for tooling | Node 26 (LTS) | Pinned; see [Project setup](#project-setup) |
| Language | TypeScript 7, `strict` mode | Type safety against the generated API types; the native compiler keeps the type-check fast |
| Framework | React | Largest ecosystem for accessible component libraries and testing |
| Build tool | Vite | Fast dev server, simple configuration |
| Routing | TanStack Router | Type-checked links, route ids and search parameters; route-level data loading; smaller than React Router ([ADR-012 amendment](../reference/adr/0012-react-spa-frontend.md#amendment-2026-12-15-tanstack-router-instead-of-react-router)) |
| Server state | TanStack Query | Caching, retries, loading and error states for API calls |
| Forms | React Hook Form with Zod | Typed validation; map API `ProblemDetails` onto fields |
| API client | Generated from the OpenAPI snapshots | No hand-written DTOs; see below |
| Styling | CSS custom properties from [design-system.md](design-system.md), plus CSS Modules | No heavy UI framework; tokens stay the single source of truth |
| Linting | oxlint with the React, jsx-a11y, TypeScript, import and Vitest rules; Stylelint for CSS | oxlint is the default linter of the Vite React template, with accessibility rules built in; Stylelint is the standard CSS linter |
| Unit and component tests | Vitest, Testing Library, axe | Fast feedback, accessibility checks included |
| E2E tests | Playwright, with axe through `@axe-core/playwright` | Journeys against the full stack; colour contrast needs a real browser |

Treat the choices as defaults. Replacing one is fine if the reason is recorded in the ADR.

## Where it lives

```text
src/
└── Frontend/
    └── TimeForCode.Frontend/        # the SPA (package.json, vite.config.ts)
        ├── src/
        │   ├── api/                 # generated clients (do not edit by hand)
        │   ├── app/                 # shell, routing, providers
        │   ├── components/          # design-system components
        │   ├── features/            # projects/, profile/, admin/, auth/
        │   ├── lib/                 # small helpers
        │   └── messages/            # all user-facing strings
        └── tests/                   # shared test setup and helpers (axe)
```

Organise by feature, not by file type. A feature folder owns its pages, queries, and tests. Shared building blocks go in `components/`.

## Project setup

Implemented in Phase 0 (#110); commands are in the project [README](../../src/Frontend/TimeForCode.Frontend/README.md).

- **Node version**: Node 26, pinned in `.nvmrc` and `package.json` `engines`. `.npmrc` sets `engine-strict`, so installing with another major version fails. CI reads `.nvmrc`.
- **Lock file**: `package-lock.json` is committed. CI installs with `npm ci --ignore-scripts`, so no package install scripts run. Dependency versions are pinned exactly.
- **Scripts**: `lint`, `typecheck`, `test:coverage` and `build` are the checks the pull request workflow runs. Lint warnings fail the check (`--deny-warnings`).
- **Coverage**: `test:coverage` writes `coverage/lcov.info` with paths relative to the repository root. The `frontend` CI job uploads it, and the .NET job passes it to SonarCloud (`sonar.javascript.lcov.reportPaths`). Test files, `tests/`, `src/main.tsx` and `vite.config.ts` are excluded from coverage.
- **Strictness**: `strict` and `noUncheckedIndexedAccess` are on. `tsc` is the native TypeScript 7 compiler; Vite and Vitest transpile without it, so only the type-check depends on it.
- **Accessibility tests**: component tests run axe through the small `axeViolations` helper in `tests/axe.ts` (axe-core directly, no wrapper library). jsdom cannot compute colour contrast, so contrast is checked in the E2E suite or by hand.

Choices that differ from the latest versions or the usual defaults, with the reason:

| Default | Chosen | Reason |
| --- | --- | --- |
| Latest jsdom (30) | jsdom 29 | jsdom 30 needs Node 24.15 or later; 29 supports every Node 24 release |
| ESLint | oxlint | The Vite React template ships oxlint; it has the React, hooks and jsx-a11y rules built in, while the ESLint jsx-a11y plugin does not support ESLint 10 yet |

## Routing and app shell

- The route tree is `src/app/router.tsx` (TanStack Router, routes in code). Registering the router there makes every `Link`, route id and search parameter type-checked. Every page renders inside `AppShell` (skip link, header, `main`, footer, background); only `main` changes on a navigation. Below 40em the header shows the logo mark; below 32em the navigation moves into a menu behind a button. A signed-in user gets an account button (their initial) that opens a menu with their name and the sign-out (`AccountMenu`). Both menus are a `Dropdown` opened through `useDisclosure`, which closes it on Escape (focus back on the button), on a click outside and after every navigation. New main pages go into `PrimaryLinks`.
- **Loading**: the home page is part of the first download. Every other page is its own chunk: its component comes from a `*.lazy.ts` route file (`createLazyRoute`), while its `loader` stays in the first download, so the code and the data of a page are fetched at the same time. A loader returns its promise without waiting for it, and the page shows its own loading state.
- **Size budget**: React is its own file (`codeSplitting` in `vite.config.ts`); it changes rarely, so browsers keep it cached across releases. `npm run size` (size-limit, `.size-limit.json`) reports the gzipped size of React, of the first load without React (shell, router, home page; budget 100 kB) and of every lazy page, and fails above the budget. CI runs it after the build. A new lazy page adds its own entry to `.size-limit.json`. The sizes and Lighthouse numbers of every `main` build are charted at `/performance/` on the docs site; a pull request shows them next to main's in its job summary (see [testing](../current/testing.md#performance-history-front-end)).
- **A page** uses the `Page` component, which sets the document title and renders the only `h1`.
- **After a navigation** to another path, `RouteAnnouncer` moves the focus to that `h1` and reads the new title to screen readers. A change of only the query string, such as paging, leaves the focus where it is.
- Import from `src/` with the `@/` alias, defined once in `tsconfig.app.json`.

## Styling and reuse

Styles are CSS Modules, one `.module.css` per component, on top of the tokens (`src/styles/tokens.css`) and the element defaults (`src/styles/base.css`). `index.html` links both through `src/styles/firstPaint.css`, with the spinner that shows while the app's code is still on its way, so the page is dark from the first paint. Reuse comes before new CSS:

| Need | Use |
| --- | --- |
| A colour, size, spacing or duration | A token; add one when a raw value appears twice |
| The same look in two places | A small component in `src/components/` with its own module, used from both |
| A style without its own markup | `composes` from the component's module, or a global helper in `base.css` (keep that list very short) |
| A second look of one component | A modifier class or prop on that component |

Checks: `npm run lint` runs Stylelint (`.stylelintrc.json`: `stylelint-config-standard`, `stylelint-config-css-modules`, camelCase class names in modules). It rejects hex and named colours outside `tokens.css` and `px` outside borders and outlines, and finds duplicate selectors and properties within a file. Repeated blocks across files are left to review: the review agent flags them (`.claude/rules/frontend-css.md`). Useful by hand: the **CSS Overview** panel in Chrome DevTools lists every colour, font size and media query in use, which shows values that should be tokens.

## Comments above declarations

Comment a declaration only when its name and types do not say enough: why it is there, what happens on a failure or without data, a limit. A comment that repeats the name is noise. Write it as a `/** ... */` doc comment. A plain `//` comment directly above one does not show in editor tooltips, so `npm run lint` rejects it with the project rule `timeforcode/doc-comment-above-declaration` (`lint/declaration-comments-plugin.js`, an oxlint JS plugin registered in `.oxlintrc.json`).

- **Allowed**: `//` inside function bodies and above object properties, comments that start with `TODO` (such as `// TODO(review): ...`), tool directives (`@ts-expect-error`, `oxlint-disable-next-line`, `prettier-ignore`, `#region`), and a `//` comment separated from the declaration by a blank line.
- **Excluded**: the generated `src/api/*.d.ts` files, through an `overrides` entry in `.oxlintrc.json`.
- **Proof**: `tests/lint/declarationComments.test.ts` lints sample sources with the repository configuration and checks that each violating sample is reported and each allowed sample is clean.

The back end uses XML docs for C#; an analyzer rejects a plain `//` above a type or member at build time.

## Authentication and the BFF

This is the most important design constraint. Read it before writing any code. The full design, the sequence diagrams and the endpoint reference are in [Authentication flow](../authentication/authentication_flow_design.md); the decision is [ADR-019](../reference/adr/0019-browser-session-in-the-bff.md).

### Facts about the backend

- The Donation, Authorization and Reporting APIs validate only a **bearer token in the `Authorization` header**. They read no cookies.
- The Authorization API is a plain token issuer: it sets and reads no cookie for the GitHub sign-in and hands out tokens only against a one-time code plus the PKCE verifier of the client that started the login.
- No token may be readable by script or stored in the browser ([ADR-005](../reference/adr/0005-http-only-cookies.md) states that goal; its cookie design is superseded).

**Consequence**: a browser SPA never holds a token and cannot call the APIs directly. It talks to one same-origin server that holds the session.

A **BFF** (backend for frontend) is a small server that exists only to serve one front-end and sits between it and the backend APIs. An **SPA** (single-page application) is a website that loads once and then updates itself with JavaScript, fetching data from APIs.

**Decision**: serve the SPA from, and call all APIs through, a thin **backend-for-frontend (BFF)** on the same origin. The BFF is an ASP.NET host, `src/Frontend/TimeForCode.Frontend.Bff` (tests in `tst/Frontend/TimeForCode.Frontend.Bff.Tests`), that does the following:

1. Serve the built SPA static files, with a fallback to `index.html` for client routes, and set the security headers.
2. Run the sign-in, hold the session and sign out: `/bff/login`, `/bff/callback`, `/bff/session`, `/bff/logout`. The browser holds one opaque `__Host-session` cookie; the access and refresh token are kept server-side in MongoDB and refreshed by the BFF.
3. Reverse-proxy `/api/donation/*` to the Donation API, `/api/reporting/*` to the Reporting API and `/api/auth/v1/user*` to the Authorization API with [YARP](https://github.com/dotnet/yarp), adding `Authorization: Bearer` from the session. The browser `Cookie` and `Authorization` headers are dropped and the `Set-Cookie` headers of the APIs removed. Every other `/api/auth/` path is `404`.
4. Optionally render meta tags for public pages (see below).

```mermaid
graph LR
    Browser["Browser (SPA)"]
    BFF["BFF\n(ASP.NET host, sessions in MongoDB)"]
    AuthAPI["Authorization API"]
    DonationAPI["Donation API"]
    ReportingAPI["Reporting API"]

    Browser -->|same-origin /api/* and /bff/*, one opaque cookie| BFF
    BFF -->|bearer token of the session| DonationAPI
    BFF -->|bearer token of the session| ReportingAPI
    BFF -->|bearer token; code exchange and refresh| AuthAPI
```

The browser only ever talks to one origin, so the CORS configuration of the APIs is not needed for the SPA and `SameSite=Strict` keeps working.

| SPA path | Forwarded to | Route in the BFF |
| --- | --- | --- |
| `/api/auth/v1/user*` | Authorization API `/api/v1/user*` | `auth` |
| `/api/donation/*` | Donation API `/api/*` | `donation` |
| `/api/reporting/*` | Reporting API `/api/*` | `reporting` |
| `/bff/*` | handled by the BFF | none |

For example, `/api/donation/v1/Project` goes to the Donation API `/api/v1/Project`. The routes and their destinations are in the BFF `appsettings.json` (`ReverseProxy`); `docker-compose.yaml` sets the destinations with `ReverseProxy__Clusters__<route>__Destinations__api__Address`. Forwarded responses get `Cache-Control: no-store`, and the absolute `Location` of an API (`http://donation-api:8080/api/v1/Project/42`) is rewritten to the route (`/api/donation/v1/Project/42`); other locations, such as the SPA, stay as they are.

Alternatives considered (ADR-019): tokens in an encrypted cookie (no server state, but no refresh lock and no real sign-out), server memory (one instance only), and the earlier design with token cookies set by the Authorization API (it tied the issuer to one client and spread cookie knowledge over services).

### CSRF

`SameSite=Strict` on the session cookie is the first layer. The second: the BFF answers 403 to any request other than `GET`, `HEAD` and `OPTIONS` that lacks the `X-Requested-With` header (any value), and also when an `Origin` header names another site, before it reaches an API. A cross-site form cannot set the header, and a cross-origin script that tries needs a CORS preflight the BFF does not approve. The SPA sends the header from its first state-changing call (`signOut` in `src/features/auth/session.ts`).

### Login redirect

Login starts with a browser navigation to `/bff/login?returnUrl=<path>`. The BFF keeps a PKCE verifier server-side and redirects to the Authorization API, which redirects to GitHub and back; the Authorization API then redirects to `/bff/callback?code=...`, where the BFF exchanges the code and opens the session. The allowed redirect targets are an allow-list in the Authorization API configuration (`AuthenticationOptions:ValidRedirectUris`, for example `http://localhost:8084/bff/callback`); add a new front-end origin there. The BFF only returns to a local path (`returnUrl`), never an arbitrary URL.

### Session handling in the SPA

- Determine who is signed in with `GET /bff/session` on app start (`fetchSession` and `SessionControls` in `src/features/auth`). `200` is signed in with the user; `401` is signed out; anything else is an error, not "signed out".
- The SPA never refreshes: the BFF refreshes expired access tokens itself. On a `401` from an API call, go to `/bff/login?returnUrl=<current path>`.
- Roles for UI decisions come from the user endpoint (`/api/auth/v1/user`). The backend remains the enforcer.

## API client generation

- Source of truth: the committed OpenAPI snapshots next to each API (see [ADR-007](../reference/adr/0007-swagger-snapshot-gate.md)).
- `npm run generate:api` generates `src/api/donation.d.ts` (and the Authorization and Reporting files, see below) from the snapshots with `openapi-typescript`. It runs through `npx` with exact versions of `openapi-typescript` and TypeScript 5, because `openapi-typescript` needs the JavaScript compiler API that the native TypeScript 7 compiler of this project does not have. The requests go through `openapi-fetch`, so request and response types come from the generated file only.
- **Decision (#112): the generated output is committed**, and CI fails when it is stale. `npm run check:api` regenerates it and fails on any `git diff` (step "API types up to date" in the `frontend` job). Committing keeps the Docker build free of files outside the front-end folder and shows API changes in the pull request diff.
- When a backend change alters a snapshot, `check:api` fails until the types are regenerated and committed; after that `typecheck` shows what the front-end must change. That is the contract gate for the front-end.
- The Authorization and Reporting snapshots have their own generated files (`authorization.d.ts`, `reporting.d.ts`, scripts `generate:api:<name>`). No typed client exists for them yet: it is added with the first feature that calls them; the BFF route `/api/auth/v1/user*` exists since #182, and the session endpoints are plain `fetch` calls in `src/features/auth/session.ts`.
- The generated paths are the API's own (`/api/v1/Project`); `src/api/donationClient.ts` adds the `/api/donation` prefix of the front-end origin to each request.

## Dev server against the local stack

1. Start the stack: `scripts/start-local.ps1` (Donation API on `http://localhost:8082`).
2. In `src/Frontend/TimeForCode.Frontend`: `npm run dev` and open the printed URL.

`vite.config.ts` proxies `/api/donation/*` to `http://localhost:8082/api/*` and `/bff` to the BFF on `http://localhost:8084`, the same routes the BFF has in the image, so the SPA code is identical in both setups. Sign-in needs the BFF and the Authorization API containers to be running; use Chrome or Firefox (Safari does not accept `Secure` cookies on `http://localhost`).

Without the stack, `npm run dev:mock` (`scripts/dev-mock.mjs`) starts the dev server with a sample API on `http://localhost:8090`: 30 projects with paging, search and the language filter, the home totals, and always signed out. It is temporary, until the seeder of #262 fills the local stack.

## Rendering strategy

- Default: a client-rendered SPA.
- **Public pages** (`/`, `/projects`, `/projects/:id`) need good titles, descriptions, and Open Graph tags for sharing and search. The simplest start is for the BFF to inject per-route meta tags into `index.html` using the public API. Full server-side rendering or static prerendering is an upgrade if measurements show it is needed.
- **Open question**: decide when the first public page is built, and record it here.

## Configuration

- No environment-specific values in the build. The SPA uses relative `/api/...` URLs.
- Any runtime configuration (for example the repository URL for the footer) is served by the BFF as a small JSON endpoint.

## Build and deployment

- `Dockerfile.frontend` builds the SPA (Node), publishes the BFF (.NET SDK) and runs the BFF on the ASP.NET runtime image as its non-root user, port 8080, with the SPA build output as its web root (`/app/wwwroot`). Deep links fall back to `index.html` (`Cache-Control: no-cache`); files under `/assets/` are cached for a year (`immutable`), and a missing file returns 404.
- The browser only talks to the front-end origin, so the APIs need no CORS. YARP sends `X-Forwarded-For`, `-Host` and `-Proto` for when an API reads them.
- The CSRF check (`X-Requested-With` on every write) relies on that: it is only safe while the APIs allow no cross-origin requests. Enabling CORS on an API, for example for a second front-end, means revisiting the check first.
- The BFF drops any `Authorization` and `Cookie` header the browser sends; the bearer token comes only from the server-side session. An `/api/...` path without a proxy route returns 404, not the SPA.
- The BFF compresses the SPA's own files (HTML, scripts, styles, SVG) with Brotli or gzip (`SpaCompression.cs`), which shrinks the JavaScript to about a third. API answers and the session status stay uncompressed: they can hold personal data, and compressing secrets next to attacker-influenced text over HTTPS enables BREACH-style attacks.
- Every forwarded API response carries `Cache-Control: no-store`, because the answers depend on the signed-in user and must not be kept by a browser or a shared cache. The price is that public data, such as the project list, is fetched again on every request.
- The front-end build, lint, type-check, and unit tests run in the `frontend` job of the pull request and main-branch workflows (`.github/workflows/`). The same job builds the front-end image from `Dockerfile.frontend`; it is not pushed until the front-end has a deployment. A failing check fails the job; on `main` it also blocks Release Please.
- `scripts/smoke-test.ps1` (section 5) checks the running front-end in the local stack: the SPA at `/` and on a deep link, a built asset, the 404 for a missing asset, the security headers on each of those responses, the routes `/api/donation/v1/Project` and `/api/auth/v1/user` (anonymous 401), and that a write without the CSRF header is refused. Section 3 signs in through the BFF (login, callback, session status, a forwarded call, silent refresh, sign-out) and proves that no token appears in any cookie, header or body.
- Target topology: one front-end container hosting the SPA. See [Deployment Status](../current/deployment-status.md).

## Testing strategy

| Level | Tooling | Scope |
| --- | --- | --- |
| Unit | Vitest | Helpers, mapping of API errors to form errors |
| Component | Testing Library, axe | Components and pages with a mocked API layer |
| E2E | Playwright, axe | Journeys against the full stack (`npm run test:e2e`, see [testing](../current/testing.md#browser-e2e-tests-front-end)); keep `data-testid` values |

Follow [testing-strategy](../current/testing.md) and ADR-008: E2E tests stay out of CI and run on demand.

## Security checklist

- No tokens in JavaScript-accessible storage; no tokens in URLs.
- Never render API-provided HTML. React escapes by default; do not use `dangerouslySetInnerHTML`.
- External links use `rel="noopener noreferrer"`.
- Security headers on every response, forwarded API responses and errors included, set by the BFF (`BrowserSecurityHeaders.cs`):
  - `Content-Security-Policy` that allows only the SPA's own origin, plus project images and owner avatars from GitHub, and no framing: `default-src 'self'; img-src 'self' https://opengraph.githubassets.com https://avatars.githubusercontent.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`. No inline scripts or styles and no `data:` URLs; React's `style` prop is allowed because it sets styles from script. Allowing another source is a deliberate change to `src/Frontend/TimeForCode.Frontend.Bff/BrowserSecurityHeaders.cs`, its tests and the smoke test's check.
  - `X-Content-Type-Options: nosniff`.
  - `Referrer-Policy: strict-origin-when-cross-origin`.
- Dependencies are pinned, and Dependabot or the existing dependency-update skill keeps them current.

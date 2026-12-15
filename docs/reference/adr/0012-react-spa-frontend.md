# ADR-012 — React single-page application behind a same-origin BFF

**Date**: 2026-10-06
**Status**: Proposed
**Amended**: 2026-12-15 (TanStack Router, see [Amendment](#amendment-2026-12-15-tanstack-router-instead-of-react-router)); 2026-11-14 (the browser session lives in the BFF, see [ADR-019](0019-browser-session-in-the-bff.md)); 2026-10-21 (nginx serves the SPA until the BFF arrives, see [Amendment](#amendment-2026-10-21-nginx-first-the-bff-with-sign-in)); 2026-11-08 (the BFF replaces nginx, see [Amendment](#amendment-2026-11-08-the-bff-replaces-nginx))

## Context

We want a front-end with a real design system, better accessibility tooling, fast public pages, and first-class access to browser APIs (the admin WebAuthn flow already needs hand-written JavaScript interop).

Two backend facts constrain the design:

- Tokens are `HttpOnly`, `SameSite=Strict` cookies (ADR-005).
- The Donation API accepts only a bearer token in the `Authorization` header. Something must therefore bridge cookie to bearer on the way to the API.

## Decision

Build the new front-end as a **React + TypeScript single-page application** (Vite), and serve it from a thin ASP.NET host acting as a **same-origin backend-for-frontend (BFF)**. The BFF serves static files and reverse-proxies `/api/auth/*` and `/api/donation/*`, reusing the cookie-to-bearer handlers. API types are generated from the committed OpenAPI snapshots (ADR-007).

Details are in [docs/frontend/architecture.md](../../frontend/architecture.md).

### Alternatives considered

| Option | Why not chosen |
| --- | --- |
| SPA calling APIs directly, cookies sent cross-origin | Donation API ignores cookies; `SameSite=Strict` blocks cross-site cookies; would need backend changes |
| Change the Donation API to accept cookies | Widens CSRF exposure and changes a stable backend for a front-end concern |
| Angular or Vue instead of React | Viable; React chosen for ecosystem size. Revisit before Phase 0 if the team prefers otherwise |

## Consequences

**Positive**:

- Backend APIs and ADR-005 stay unchanged; tokens never reach JavaScript.
- Typed, generated API clients make backend contract changes visible at compile time.
- Public pages can be lean; the design system and accessibility checks are first-class.

**Negative**:

- A second technology stack (Node tooling) to build, test, and maintain.
- The BFF is a new moving part and needs CSRF protection (custom header) and a CSP.
- Public pages need a meta-tag or prerendering story for sharing and search.

## Amendment (2026-10-21): nginx first, the BFF with sign-in

Decided in [#111](https://github.com/wouterfennis/TimeForCode/issues/111): the BFF arrives when the first feature needs it, not at the start of Phase 0.

- **Until sign-in**: nginx serves the SPA (`Dockerfile.frontend`, `src/Frontend/nginx.conf`) and sets the security headers, including the Content Security Policy. Serving the files and the public project list (#112) need no sign-in, so nothing needs the cookie-to-bearer bridge yet.
- **From sign-in (#113) on**: the BFF is introduced. Authenticated calls need the token cookie turned into a bearer header. The cookie holds a JSON document, so nginx cannot do that, and that logic belongs in tested code rather than in nginx configuration. CSRF protection arrives with the BFF too: before #113 the SPA sends no authenticated, state-changing requests.
- **What keeps the switch cheap**: the SPA only calls relative paths on its own origin. Until #113 nginx forwards them (#112 adds `/api/donation/*`); from #113 on the BFF handles them, or nginx forwards them to the BFF. The SPA does not change.

| SPA path | Forwarded to |
| --- | --- |
| `/api/auth/*` | Authorization API `/api/*` |
| `/api/donation/*` | Donation API `/api/*` |

For example, `/api/donation/v1/Project` goes to the Donation API's `/api/v1/Project`.

## Amendment (2026-11-08): the BFF replaces nginx

Decided in [#182](https://github.com/wouterfennis/TimeForCode/issues/182), split from sign-in (#113) so the BFF lands as its own, behaviour-neutral step:

- **The BFF serves everything**: `src/Frontend/TimeForCode.Frontend.Bff` serves the SPA files, sets the security headers (the same Content Security Policy, `nosniff` and `Referrer-Policy` as before) and forwards both API routes. nginx and `src/Frontend/nginx.conf` are removed; `Dockerfile.frontend` builds one ASP.NET image. Considered: nginx keeps the files and forwards `/api/*` to the BFF, which keeps #111's configuration but adds a container and splits the headers over two places.
- **Forwarding with YARP**, configured in the BFF's `appsettings.json`. The bearer token comes from the shared `CookieAuthorizationHandler`, plugged into YARP's outgoing client.
- **CSRF**: requests other than `GET`, `HEAD` and `OPTIONS` need the `X-Requested-With` header, or the BFF answers 403 without calling an API.

## Follow-up when accepted

- Update Arc42 section 04 (frontend row), 05 (building blocks), 07 (deployment), 09 (index), and 11 (risks).
- Update ADR-005 consequences with the CSRF approach.
- Update `docs/current/overview.md` at cutover.

## Amendment (2026-11-14): the BFF holds the session

The BFF no longer turns token cookies into a bearer header. It keeps the tokens server-side behind one opaque `__Host-session` cookie, runs the sign-in with a PKCE-bound one-time code, refreshes tokens itself and exposes `/bff/login`, `/bff/callback`, `/bff/session` and `/bff/logout`. Only the user endpoints of the Authorization API stay reachable through it. Decision and trade-offs: [ADR-019](0019-browser-session-in-the-bff.md).

## Amendment (2026-12-15): TanStack Router instead of React Router

The architecture listed React Router as the default router. While building the app shell (#211) it was replaced by TanStack Router:

- **Type safety**: with the router registered, every link, route id and search parameter is checked by TypeScript. Paging, search and the language filter on the project list (#213) get typed, validated search parameters instead of hand-parsed strings.
- **Size**: in the same small app, React Router 8.5 adds 33.7 kB gzipped and TanStack Router 1.171 adds 27.5 kB; the first download of the SPA went from 105.7 kB to 100.0 kB.
- **Same capabilities**: route-level loaders, code splitting per route and scroll restoration.

Routes are defined in code (`src/app/router.tsx`), without TanStack's file-based routing and its Vite plugin, to keep the build unchanged.

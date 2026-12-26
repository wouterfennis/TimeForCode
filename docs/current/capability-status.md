# Capability Status

Status: Current

This document provides an explicit, feature-level view of what is implemented, partially implemented, or not yet started.

| ✅ = Done | ⚠️ = Partial / Stubbed | ❌ = Not started |

---

## Authentication and Identity

| Capability | Status | Notes |
| --- | --- | --- |
| GitHub OAuth 2.0 login | ✅ | Full flow implemented |
| Internal JWT issuance (RS256) | ✅ | Access token + refresh token |
| Refresh token rotation | ✅ | 7-day expiry, rotated on use; only a SHA-256 hash is stored; replaying a rotated token revokes all of the user's refresh tokens; records are removed by a TTL index on expiry; admin sessions refresh to an `admin` scope token |
| Browser session without tokens in the browser | ✅ | Opaque HttpOnly session cookie; tokens server-side in the BFF (ADR-019) |
| Logout | ✅ | Clears tokens |
| User account creation on first login | ✅ | Linked to GitHub identity |
| Delete account and personal data | ✅ | `DELETE /api/v1/user` removes the profile and refresh tokens and anonymises the contributor in the Donation module; stored data is listed in [personal data](../reference/personal-data.md). No data export yet |
| Multiple identity providers (e.g. Google) | ❌ | Architecture supports it; not configured |
| Admin identity management | ❌ | No admin account management |
| Test-only admin token (local and CI stack) | ✅ | `POST /api/v1/test-admin-access/token`; off by default, startup fails if enabled outside Development and Test; enabled by the compose file only when `TEST_ADMIN_ACCESS_SECRET` is set, which `scripts/start-local.ps1` does; not enabled outside the local stack. See [ADR-017](../reference/adr/0017-test-only-admin-access.md) |

---

## Project Management

| Capability | Status | Notes |
| --- | --- | --- |
| Register a project (API endpoint) | ✅ | POST /api/v1/project fully implemented; fetches full GitHub metadata on publish |
| Fetch project metadata from GitHub | ✅ | GithubRepositoryApiService calls the GitHub REST API on publish; locally routed to the Identity Provider Mock |
| List projects | ✅ | GET /api/v1/project with pagination; lists `Active` projects only; no authentication required |
| Search and filter projects | ✅ | Same endpoint with `searchText`, `language` and `tag` filters (combinable), newest-first sort and Mongo indexes; back-end only, see [project search](api-surface.md#project-search) |
| Project lifecycle (submit, approve, request changes, archive, re-activate) | ✅ | Back-end only; maintainers read their own non-Active project and the reviewer reason via `GET /api/v1/project/{id}/manage`; states Draft, PendingApproval, Active, Archived; approve and request-changes are admin-only, the rest maintainer-only; the `Active`-only donation rule is enforced in the domain but no donation endpoint exists yet |
| Maintainer profile and own projects | ✅ | Back-end only; `Maintainer` document upserted by platform user id when a project is registered; `GET /api/v1/maintainer/me` and `GET /api/v1/maintainer/me/projects` (status and donated hours per project), see [maintainer endpoints](api-surface.md#maintainer-endpoints); owner-only operations check the project's publisher |
| Update project details | ❌ | No endpoint |
| Project milestone tracking | ❌ | Domain model exists; no API |
| Project tagging | ❌ | Domain model exists; no API |

---

## Donations

| Capability | Status | Notes |
| --- | --- | --- |
| Create a donation pledge | ✅ | `POST /api/v1/project/{id}/donation`, back-end only; `Active` projects only; donor organization XOR individual |
| List donations for a project | ✅ | `GET /api/v1/project/{id}/donation` (anonymous) and `GET /api/v1/donation` (own donations), with hours committed, hours logged and progress |
| Donation state transitions (Pending → Active → Completed) | ✅ | Activate and cancel by the donor or an administrator; completion is automatic when logged hours reach the commitment |
| Hour allocation per contributor | ❌ | Logged hours count toward the project's Active donations (oldest first), not per contributor |
| Hour completion tracking | ✅ | `hoursLogged` and `progressPercentage` per donation; donor organizations show `hoursSpent` and `hoursAvailable` |
| Cancel or withdraw a donation | ✅ | `POST /api/v1/donation/{id}/cancel` while Pending or Active |

---

## Organizations and Contributors

| Capability | Status | Notes |
| --- | --- | --- |
| Register a donor organization | ❌ | Domain model exists; no API |
| Manage organization employees | ❌ | Not implemented |
| Register as an individual contributor | ✅ | `PUT /api/v1/contributor/me` creates the contributor on first use; logging hours creates it too, and both reuse the single contributor per platform user |
| Contributor skill profile | ✅ | Role, normalised skills, hours available and optional donor organization link; own profile or administrators only; administrators list the contributors of a donor organization. Matchmaking does not use it yet |
| Donations and contributions of a donor organization | ✅ | `GET /api/v1/donororganization/{id}/donation` and `.../contribution`, read-only, back-end only; affiliated contributors and administrators; both lists are paged, at most 1000 affiliated contributors are read (DEBT-21), and affiliation is self-declared (DEBT-19). Input for the Reporting context |
| View available donated hours | ❌ | Not implemented |

---

## Matchmaking

| Capability | Status | Notes |
| --- | --- | --- |
| Match donated hours to project needs | ❌ | No implementation |
| Suggest projects based on skills | ❌ | No implementation |
| Campaign and spotlight features | ❌ | Concept only |

---

## Reporting and Impact

| Capability | Status | Notes |
| --- | --- | --- |
| Hours donated per organization | ✅ | Impact report: `GET /api/v1/reporting/donororganization/{id}/impact-report` (hours pledged and logged, projects supported, breakdown per project); back-end only, no dashboard yet |
| Contribution history export | ✅ | `GET /api/v1/reporting/donororganization/{id}/contribution-history?format=Json\|Csv`; back-end only; reads every page of the Donation lists, only the cap on affiliated contributors can leave contributions out (DEBT-21) |
| Project donation report | ✅ | `GET /api/v1/reporting/project/{id}/donation-report` for the maintainer and administrators (hours received and logged, progress, donations per status, contributors with hours) and `GET /api/v1/reporting/project/{id}/public-summary` without an account (totals only, no personal data); back-end only, no dashboard yet |
| Hours spent per project | ⚠️ | Contributions can be logged, listed, corrected and soft deleted per project (`POST`/`GET /api/v1/project/{id}/contribution`, `PUT`/`DELETE .../{contributionId}`); no total field or dashboard yet |
| Contribution history for a user | ❌ | Not implemented |
| Impact dashboard | ❌ | Not implemented |
| Badges and tiers | ✅ | Admin-configured tiers per recipient type (`PUT/DELETE /api/v1/reporting/badge-tier/...`), badges for donor organizations and contributors awarded once per tier (`GET /api/v1/reporting/donororganization/{id}/badges`, `.../contributor/{id}/badges`) and public statistics (`GET /api/v1/reporting/statistics`); back-end only, no front-end yet |
| Embeddable README badges | ✅ | Anonymous SVG badge images for the hours a project received and its progress (`GET /api/v1/reporting/project/{id}/badge/hours-received.svg`, `.../progress.svg`) and for the highest tier of a donor organization or a contributor (`.../donororganization/{id}/badge.svg`, `.../contributor/{id}/badge.svg`); neutral "not found", "no badge yet" and "unavailable" images instead of errors, cache headers and the `public` rate limit |

---

## React front end

| Capability | Status | Notes |
| --- | --- | --- |
| SPA scaffold (Vite, React, TypeScript) | ✅ | Design tokens (dark first, rem sizes, contrast-tested), base styles with focus ring and reduced motion, CSS Modules through the `@/` alias, Stylelint |
| App shell and routing | ✅ | Header (logo, Projects link, sign-in or an account menu; on phones the logo mark and a menu button), footer, skip link, paper-plane background with scroll parallax; TanStack Router with type-checked routes, every page but home lazy-loaded with its data in parallel; focus moves to the new page heading and the title is announced after navigation. Pages fade out and in on a navigation |
| Home page | ✅ | Hero with spotlight and up to three featured project cards (repository facts, hours logged and progress) that swipe on small screens, rows of recently added and popular projects that scroll sideways, how it works, platform totals from the Reporting API, greeting and one-time welcome message for signed-in users; cards link to GitHub until the detail page exists |
| Not-found and error pages | ✅ | An unknown address and a page that crashes or cannot load each get a message and a way to continue, inside the app shell; also shown without the shell when that crashes |
| Public project list | ✅ | At `/projects`: project cards with paging, a choice of 12, 24 or 48 per page, search and a language filter, all in the address; placeholder, empty, no-match and error states; read through the BFF at `/api/donation/*` (see [page specs](../frontend/page-specs.md#project-list--projects)). No detail page yet (#215) |
| Generated API types | ✅ | `src/api/donation.d.ts`, `authorization.d.ts` and `reporting.d.ts` are generated from the OpenAPI snapshots and committed; CI fails when it is stale |
| Front-end quality gates in CI | ✅ | npm audit (high and critical), API types check, lint (oxlint), typecheck, Vitest with axe, coverage to SonarCloud and build run in the `frontend` job, plus a bundle-size budget (100 kB gzip for the first load without React, size per page reported) |
| Browser E2E tests | ✅ | Playwright against the local stack, on demand only: shell smoke tests, the home page, the error pages, the project list (paging, page size, filter, loading and page changes, with a mocked API) and a slow first load, with axe colour-contrast checks; the home tests need seeded projects |
| Performance budgets and history | ✅ | On demand: Lighthouse (mobile) budgets against the local stack. In CI: bundle sizes and Lighthouse charted per `main` build at `/performance/` on the docs site, compared in each pull request's job summary (first CI run still to come) |
| Compressed SPA files | ✅ | The BFF sends the SPA's HTML, JS, CSS and SVG with Brotli or gzip; API answers are never compressed |
| Dependency vulnerability gate | ✅ | NuGet audit runs on every restore (transitive packages included); a high or critical advisory (NU1903/NU1904) fails the build locally and in CI. Moderate advisories stay warnings. The required `Dependency review` PR check blocks a PR that adds a NuGet, npm or Actions dependency with a high or critical advisory |
| GitHub security features | ✅ | CodeQL default setup (C#, JS/TS, Actions; high alerts block merges), Dependabot alerts and security updates, secret scanning with push protection, private vulnerability reporting |
| Login, project and donation screens | ❌ | Not implemented |
| Donation pledge form | ❌ | Not implemented |
| Organization profile page | ❌ | Not implemented |
| Contributor profile page | ❌ | Not implemented |
| Impact dashboard | ❌ | Not implemented |
| Success stories | ❌ | Concept only |
| Forum | ❌ | Concept only |

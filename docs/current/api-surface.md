# Current API Surface

Status: Current

This document lists all API endpoints that currently exist in the codebase, their status, and known gaps.

---

## Front-end BFF

The host at `http://localhost:8084` (locally) serves the SPA and the browser-facing session endpoints. Its OpenAPI document is `src/Frontend/TimeForCode.Frontend.Bff/TimeForCode.Frontend.Bff.json`. State-changing requests need the `X-Requested-With` header and an `Origin` of this host. Details: [authentication flow](../authentication/authentication_flow_design.md).

| Method | Path | Status | Description |
| --- | --- | --- | --- |
| `GET` | `/bff/login?returnUrl=` | ✅ | Starts the sign-in: `302` to the Authorization API login with a PKCE challenge; sets the short-lived `__Host-login` cookie. `returnUrl` must be a local path |
| `GET` | `/bff/callback?code=` | ✅ | Completes the sign-in: exchanges the code with the stored verifier, opens the session (`__Host-session` cookie) and redirects to `returnUrl`; on failure redirects to `/?signInError=1` |
| `GET` | `/bff/session` | ✅ | `200` with `{ isSignedIn, isNewUser, isAdmin, userId, login, avatarUrl }` (never a token), `401` when not signed in; not cached |
| `POST` | `/bff/logout` | ✅ | Revokes the refresh token, ends the session, clears the cookie; `204` (also without a session), `403` without the header or from another origin |
| `POST` | `/bff/admin/registration/options` | ✅ | Body `{ bootstrapSecret }`; `200` with `{ ceremonyId, optionsJson }` for `navigator.credentials.create`; `400` without a reason |
| `POST` | `/bff/admin/registration` | ✅ | Body `{ bootstrapSecret, credentialJson, ceremonyId }`; claims the admin role, opens the session (`__Host-session` cookie) and returns `{ isSignedIn, isNewUser, isAdmin, userId, login, avatarUrl }`, never a token; `400` without a reason |
| `POST` | `/bff/admin/authentication/options` | ✅ | `200` with `{ ceremonyId, optionsJson }` for `navigator.credentials.get`; `400` when no passkey is registered |
| `POST` | `/bff/admin/authentication` | ✅ | Body `{ credentialJson, ceremonyId }`; opens the admin session like the registration; `400` without a reason |
| `*` | `/api/donation/{**rest}` | ✅ | Forwarded to the Donation API as `/api/{rest}` with the session bearer token; no `Cookie` header and no `Set-Cookie` pass |
| `*` | `/api/reporting/{**rest}` | ✅ | Forwarded to the Reporting API as `/api/{rest}`, in the same way |
| `*` | `/api/auth/v1/user{**rest}` | ✅ | Forwarded to the Authorization API user endpoints; every other `/api/auth/...` path is `404` |

---

## Authorization API

Base URL (local): `http://localhost:8080`
Base URL (production): `https://timeforcode-auth-api.azurewebsites.net`

The Authorization API exposes OAuth 2.0 endpoints and an OpenID Connect discovery document so downstream services can validate tokens.

### Authentication Endpoints

| Method | Path | Status | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/authentication/login` | ✅ | Initiates OAuth 2.0 login; needs `RedirectUri` (allow-listed) and a PKCE `CodeChallenge` (S256, 43 characters); redirects to GitHub |
| `GET` | `/api/v1/authentication/callback` | ✅ | Handles OAuth 2.0 callback; redirects to the redirect uri with a single-use `?code=`; no token and no cookie |
| `POST` | `/api/v1/authentication/token` | ✅ | Exchanges the one-time code and the PKCE `codeVerifier` for the access and refresh token; the code is single use and expires after 60 seconds |
| `POST` | `/api/v1/authentication/refresh` | ✅ | Takes the refresh token in the body, returns new access and refresh tokens and invalidates the sent token (POST only; GET returns 405); `400` for an unknown, expired or replayed token |
| `POST` | `/api/v1/authentication/logout` | ✅ | Takes the refresh token in the body and revokes it; `204`; no cookie is set |

### Admin passkey endpoints

The administrator signs in with a WebAuthn passkey ([ADR-011](../reference/adr/0011-webauthn-admin-authentication.md)). The browser reaches these only through the BFF (`/bff/admin/...`, see above); the Authorization API sets no cookie here. A ceremony id from an options call works once and expires (`AdminPasskeyOptions:CeremonyLifetimeInSeconds`, default 300). Rate limit policy `admin-auth`.

| Method | Path | Status | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/admin-authentication/registration/options` | ✅ | Body `{ "bootstrapSecret" }`. `200` with `{ ceremonyId, optionsJson }` while no admin passkey is registered; `400` for a wrong secret or a claimed role |
| `POST` | `/api/v1/admin-authentication/registration` | ✅ | Body `{ bootstrapSecret, credentialJson, ceremonyId }`. Claims the admin role once; `200` with `{ accessToken, refreshToken, isNewUser }` in the body; `400` otherwise |
| `POST` | `/api/v1/admin-authentication/authentication/options` | ✅ | `200` with `{ ceremonyId, optionsJson }`; `400` when no passkey is registered |
| `POST` | `/api/v1/admin-authentication/authentication` | ✅ | Body `{ credentialJson, ceremonyId }`. `200` with the tokens; `400` for an unknown, expired or used ceremony, a wrong device or a signature counter that did not increase |

### Test-only admin endpoint

Not part of the published contract: hidden from the OpenAPI document and absent from the Swagger snapshot. It exists so live tests can act as the admin without a WebAuthn passkey, and is off unless `TestAdminAccess:Enabled` is `true` (see [ADR-017](../reference/adr/0017-test-only-admin-access.md)).

| Method | Path | Status | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/test-admin-access/token` | ✅ | Body `{ "secret": "..." }`. `200` with `{ "token", "expiresAfter" }`: an admin access token (scope and role `admin`, claim `amr=test`, at most 15 minutes, no refresh token, no cookies). `401` for a wrong secret, `404` when the endpoint is disabled (the default) |

### User Endpoints

| Method | Path | Status | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/user` | ✅ | Returns the currently authenticated user's profile |
| `DELETE` | `/api/v1/user` | ✅ | Deletes the caller's account: asks the Donation API to anonymise the contributor, then deletes the refresh tokens and the profile; `204` on success, `404` when the profile does not exist, `502` when the Donation API fails (nothing is removed, retry later), `401` without a token. See [personal data](../reference/personal-data.md) |
| `GET` | `/api/v1/user/repositories` | ✅ | Returns the caller's public GitHub repositories, read with the application's own GitHub credentials (no user token is stored); `502` when GitHub fails |
| `GET` | `/api/v1/user/repositories/{owner}/{repo}` | ✅ | Returns one public GitHub repository (`404` for private or unknown ones), read with the application's own GitHub credentials; `400` when `owner` or `repo` is not a valid GitHub name (see [declared input limits](#declared-input-limits)) |

### OpenID Connect / JWKS

| Method | Path | Status | Description |
| --- | --- | --- | --- |
| `GET` | `/.well-known/openid-configuration` | ✅ | OpenID Connect discovery document |
| `GET` | `/.well-known/jwks.json` | ✅ | Public key set for JWT validation: the current and, while configured, the previous signing key, each with `kid`, `use` (`sig`) and `alg` (`RS256`) |

---

## Donation API

Base URL (local): `http://localhost:8082`

The Donation API is responsible for projects, donations, organizations, and contributors.

### Project Endpoints

| Method | Path | Status | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/project` | ✅ | Registers a public GitHub repository as a project in state `Draft` (user JWT required); fetches full metadata from GitHub; returns 400 for private/archived repos, 409 if the repository is already registered in any state |
| `GET` | `/api/v1/project` | ✅ | Searches `Active` projects with optional text, language and tag filters and paging; no authentication required (see [Project search](#project-search)) |
| `GET` | `/api/v1/project/{id}` | ✅ | Returns full project details of an `Active` project (404 otherwise); no authentication required |
| `GET` | `/api/v1/project/{id}/manage` | ✅ | Maintainer reads their own project in any state (user JWT, owner only); returns `{ "project": { ..., "status" }, "reviewerReason" }`; `403` for another user's project, `404` unknown project |
| `POST` | `/api/v1/project/{id}/submit` | ✅ | Maintainer submits a `Draft` project for review → `PendingApproval` (user JWT, owner only) |
| `POST` | `/api/v1/project/{id}/approve` | ✅ | Administrator approves a `PendingApproval` project → `Active` (admin JWT, scope `admin`) |
| `POST` | `/api/v1/project/{id}/request-changes` | ✅ | Administrator returns a `PendingApproval` project to `Draft`; body `{ "reason": "..." }` (max 1000 chars) is stored and returned as `reviewerReason` (admin JWT) |
| `POST` | `/api/v1/project/{id}/archive` | ✅ | Maintainer archives an `Active` project → `Archived` (user JWT, owner only); replaces the former `DELETE /api/v1/project/{id}` |
| `POST` | `/api/v1/project/{id}/reactivate` | ✅ | Maintainer re-activates an `Archived` project → `Active` (user JWT, owner only) |

The lifecycle endpoints return `200 OK` with `{ "projectId", "status", "reviewerReason" }`. Error cases: `401` no/invalid token, `403` wrong role or not the project's maintainer, `404` unknown project, `409` transition not allowed from the current state (the problem details name the required state), `400` invalid request body.

Example request-changes call and response:

```http
POST /api/v1/project/5f43a0e74b12c84f1b000001/request-changes
Authorization: Bearer <admin token>
Content-Type: application/json

{ "reason": "Please add a description" }
```

```json
{ "projectId": "5f43a0e74b12c84f1b000001", "status": "Draft", "reviewerReason": "Please add a description" }
```

Example `409` problem details: `{ "title": "Transition not allowed", "status": 409, "detail": "A project can only be approved from state PendingApproval, but it is Draft." }`.

#### Project search

`GET /api/v1/project` is anonymous and only ever returns `Active` projects; `Draft`, `PendingApproval` and `Archived` projects are never exposed.

| Query parameter | Default | Description |
| --- | --- | --- |
| `searchText` | none | Case-insensitive literal substring match on the project name, full name or description (regex characters are escaped); at most 100 characters |
| `language` | none | Exact, case-sensitive match on the GitHub language, for example `C#`; at most 100 characters |
| `tag` | none | Case-insensitive match on one GitHub topic (topics are stored lowercase); at most 100 characters |
| `pageNumber` | `1` | 1-based page number, 1 to 10000 |
| `pageSize` | `20` | Items per page, 1 to 100 |

Supplied criteria are combined with AND; leading and trailing whitespace is trimmed and blank values count as absent. Sort order is fixed: publication date (`publishedAt`) newest first, then project id descending, so pages are stable.

```http
GET /api/v1/project?searchText=rocket&language=C%23&tag=gaming&pageNumber=1&pageSize=20
```

```json
{
  "projects": [
    {
      "id": "5f43a0e74b12c84f1b000001",
      "name": "rocket-planner",
      "fullName": "owner/rocket-planner",
      "description": "Plan your launches",
      "githubUrl": "https://github.com/owner/rocket-planner",
      "language": "C#",
      "stargazersCount": 42,
      "forksCount": 5,
      "openIssuesCount": 3,
      "ownerLogin": "owner",
      "ownerAvatarUrl": "https://avatars.githubusercontent.com/u/1?v=4"
    }
  ],
  "totalCount": 1,
  "pageNumber": 1,
  "pageSize": 20
}
```

`totalCount` is the number of projects matching all criteria, not the page length; no matches returns `200` with an empty `projects` array and `totalCount` `0`. The limits are also declared in the OpenAPI document (`minimum`, `maximum`, `maxLength`) so generated clients can see them. Error cases: `400` validation problem details (`errors` lists the offending parameter) for `pageNumber` outside 1 to 10000, `pageSize` outside 1 to 100, or a `searchText`, `language` or `tag` longer than 100 characters; `500` unexpected error, including a search that exceeds the 5 second server-side time limit.

### Donation Endpoints

| Method | Path | Status | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/project/{id}/donation` | ✅ | Pledges hours to an `Active` project (user JWT); body `{ "hours": 1-10000, "asIndividual": true }` or `{ "hours": 20, "donorOrganizationId": "<id>" }`, exactly one donor; returns `201` with the donation (id, project id, donor organization id when given, `status` `Pending`, `hoursCommitted`, `hoursLogged` 0, `progressPercentage`, `createdAt`, `updatedAt`); `400` for invalid hours, no donor or both donors, `401` without a token, `404` for an unknown project or donor organization, `409` when the project is not `Active` |
| `GET` | `/api/v1/project/{id}/donation` | ✅ | Lists the donations of an `Active` project, oldest first, as `{ "donations": [...] }` (at most 1000); no authentication required; `404` for an unknown or non-`Active` project |
| `GET` | `/api/v1/donation` | ✅ | Lists the caller's own donations, oldest first, as `{ "donations": [...] }` (user JWT); `401` without a token |
| `GET` | `/api/v1/donororganization/{id}/donation` | ✅ | Lists the donations pledged for a donor organization, oldest first, as a page `{ "donations": [...], "totalCount", "pageNumber", "pageSize" }` (`pageNumber` 1 to 10000, default 1; `pageSize` 1 to 100, default 20; user or admin JWT; contributors affiliated with the organization and administrators only); `400` for a malformed id, invalid paging parameters or missing identity, `401` without a token, `403` for other users, `404` for an unknown organization |
| `POST` | `/api/v1/donation/{id}/activate` | ✅ | Pending -> Active; allowed for the donor who pledged it and for administrators (scope `user` or `admin`); returns `200` with the donation; `403` for other users, `404` unknown donation, `409` when not `Pending` |
| `POST` | `/api/v1/donation/{id}/cancel` | ✅ | Pending or Active -> Cancelled; same permissions as activate; `409` when `Completed` or `Cancelled` |

Activate and cancel answer `409` when the donation was changed concurrently (optimistic `version` check); reload and retry. Data reset (ADR-014): donations are stored in their own `Donation` collection with a `version` field, and `DonorOrganization.Donations` no longer exists; drop old `Donation` documents and organization `Donations` arrays before deploying.

A donation completes automatically (Active -> Completed) when the hours logged through `POST /api/v1/project/{id}/contribution` reach `hoursCommitted`. Logged hours count toward the project's `Active` donations only, oldest pledge first, and spill over to the next donation. Donor organization responses carry `hoursSpent` (hours logged on all its donations) and `hoursAvailable` (committed minus logged on its `Active` donations).

### Organization Endpoints

| Method | Path | Status | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/donororganization` | ✅ | Registers a donor organization; returns 400 for invalid input or 409 for a duplicate name |
| `GET` | `/api/v1/donororganization` | ✅ | Returns a paginated list of donor organizations; returns 400 for invalid pagination parameters |
| `GET` | `/api/v1/donororganization/{id}` | ✅ | Returns a donor organization's details; returns 404 when not found |
| `PUT` | `/api/v1/donororganization/{id}` | ✅ | Updates a donor organization; returns 404 when not found or 409 for a duplicate name |
| `DELETE` | `/api/v1/donororganization/{id}` | ✅ | Deletes a donor organization; returns 204 No Content on success or 404 when not found |

### Contribution Endpoints

| Method | Path | Status | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/project/{id}/contribution` | ✅ | Logs hours on an `Active` project (user JWT); body `{ "hours": 1-10000, "githubReference": "https://github.com/..." }` (`githubReference` optional, HTTPS github.com only); upserts the caller as a `Contributor` by `sub` and returns `201` with the contribution (id, contributor id, GitHub login and avatar snapshot, hours, reference, `loggedAt`); `400` for invalid hours or reference or a token without `login`/`avatar_url` claims, `401` without a token, `404` for an unknown or non-`Active` project |
| `GET` | `/api/v1/donororganization/{id}/contribution` | ✅ | Lists the contributions logged by the contributors currently affiliated with a donor organization, earliest first, as a page `{ "contributions": [...], "totalCount", "pageNumber", "pageSize" }` (`pageNumber` 1 to 10000, default 1; `pageSize` 1 to 100, default 20; deleted contributions are left out; at most 1000 affiliated contributors are read, DEBT-21; user or admin JWT; contributors affiliated with the organization and administrators only); `400` for a malformed id or missing identity, `401` without a token, `403` for other users, `404` for an unknown organization |
| `PUT` | `/api/v1/project/{id}/contribution/{contributionId}` | ✅ | Corrects a contribution (user or admin JWT; the contributor who logged it or an administrator, scope `admin`); body `{ "hours": 1-10000, "githubReference": "https://github.com/..." }` replaces both values (an omitted `githubReference` removes it); the previous values are appended to the stored history with the corrector and time (the history is not exposed by the API); lowering the hours releases the difference from the donations the contribution was counted toward (newest allocation first; a `Completed` donation that falls below its commitment becomes `Active` again), raising them counts the extra hours toward the project's `Active` donations like logging does; `200` with the contribution; `400` for invalid hours or reference, `401` without a token, `403` for another user, `404` for an unknown or already deleted contribution, `409` when it was changed concurrently |
| `DELETE` | `/api/v1/project/{id}/contribution/{contributionId}` | ✅ | Soft deletes a contribution (user or admin JWT; the contributor who logged it or an administrator): it stays stored with who deleted it and when, no longer appears in the list and no longer counts towards the hours, and all its hours are released from the donations it was counted toward (a `Completed` donation that falls below its commitment becomes `Active` again); `204`; `401` without a token, `403` for another user, `404` for an unknown or already deleted contribution, `409` when it was changed concurrently |
| `GET` | `/api/v1/project/{id}/contribution` | ✅ | Lists the non-deleted contributions of an `Active` project, earliest first, as `{ "contributions": [...] }` (at most 1000); no authentication required; `404` for an unknown or non-`Active` project |

The user JWT issued by the Authorization API carries the `login` and `avatar_url` claims (GitHub login and avatar URL of the account) next to `sub`, `scope` and `aud`; the Donation API reads them to fill the contributor snapshot.

### Maintainer Endpoints

The maintainer profile is created (or its GitHub login and avatar refreshed) when a user registers a project with `POST /api/v1/project`; the token must carry the `login` and `avatar_url` claims, otherwise registration answers `400`. Owner-only project operations (`manage`, `submit`, `archive`, `reactivate`) compare the project's publisher with the caller and answer `403` for anyone else.

| Method | Path | Status | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/maintainer/me` | ✅ | Returns the caller's maintainer profile (user JWT): `{ "id", "githubLogin", "avatarUrl" }`; `404` when the caller never registered a project, `401` without a token |
| `GET` | `/api/v1/maintainer/me/projects` | ✅ | Lists the caller's projects in any lifecycle state, oldest first (user JWT): `{ "projects": [ { "project": { ..., "status" }, "hoursDonated": 15 } ] }`; `hoursDonated` adds up the hours committed by `Active` and `Completed` donations (pending and cancelled ones are not counted); an empty list when the caller has no projects, `401` without a token |

### Contributor Endpoints

| Method | Path | Status | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/contributor/{userId}/anonymise` | ✅ | Service call from the Authorization API at account deletion (token scope `service` only; `403` for user and admin tokens): replaces the contributor and the login and avatar snapshot on their contributions with a generic deleted user and keeps the hours; `204`, also when the user has no contributions or was already anonymised; `400` for a malformed id |
| `GET` | `/api/v1/contributor/me` | ✅ | Returns the caller's profile (user JWT): `{ id, githubLogin, avatarUrl, role, skills, hoursAvailable, donorOrganizationId }` (`role`, `hoursAvailable` and `donorOrganizationId` absent when not set, `skills` empty when none); `404` when the caller never became a contributor, `401` without a token |
| `PUT` | `/api/v1/contributor/me` | ✅ | Replaces the caller's profile and registers the caller as a contributor when needed, reusing the contributor that logging hours created (user JWT); body `{ "role": "Backend developer", "skills": ["C#", "MongoDB"], "hoursAvailable": 10, "donorOrganizationId": "<id>" }`, every field optional and left-out fields are cleared; skills are trimmed, blank ones dropped and duplicates merged ignoring case (first spelling wins); returns `200` with the profile; `400` for a role over 100 characters, more than 50 skills, a skill over 100 characters, `hoursAvailable` outside 0-10000 or a malformed organization id, `404` for an unknown donor organization, `401` without a token |
| `GET` | `/api/v1/contributor/{id}` | ✅ | Returns a profile by contributor id; only the contributor themselves (user JWT) and administrators; `200` with the profile, `403` for another user's profile, `404` for an unknown contributor, `400` for a malformed id, `401` without a token |
| `PUT` | `/api/v1/contributor/{id}` | ✅ | Replaces a profile by contributor id, same body and responses as `PUT /contributor/me` plus `403` for another user's profile; allowed for the contributor themselves and administrators |
| `GET` | `/api/v1/donororganization/{id}/contributor` | ✅ | Lists the contributors affiliated with a donor organization, ordered by GitHub login (at most 1000; admin JWT only; `403` for user tokens); `200` with `{ "contributors": [ ...profiles ] }`, empty when there are none; `404` for an unknown organization, `400` for a malformed id, `401` without a token |

### Public totals

Anonymous, aggregate-only reads that the Reporting API uses for badges and statistics. They expose hour totals, never personal data. A contributor's total only adds up what `GET /api/v1/project/{id}/contribution` already returns publicly; the `404` for an unknown contributor does confirm that an identifier exists (see arc42 chapter 08, public aggregate reads).

| Method | Endpoint | Status | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/v1/contributor/{id}/hours` | ✅ | Total hours of the non-deleted contributions of a contributor; `200` with `{ "totalHours": 25 }`, `400` for a malformed id, `404` for an unknown contributor |
| `GET` | `/api/v1/donororganization/{id}/hours` | ✅ | Hours logged on the Active and Completed donations of a donor organization; `200` with `{ "hoursLogged": 17 }`, `400`, `404` for an unknown organization |
| `GET` | `/api/v1/statistics` | ✅ | Platform totals; `200` with `{ "totalHoursLogged": 20, "organizationsSupported": 2 }`, zeros when nothing was logged |

---

## Reporting API

The Reporting API (`:8083` locally) is back-end only. It reads the donations and contributions of a donor organization from the Donation API over HTTP with the caller's own bearer token, so the Donation API decides who may read: contributors affiliated with the organization and administrators (see DEBT-19: affiliation is self-declared). Reporting never writes to the Donation API. Its only data of its own are the badge tiers and awarded badges, kept in a MongoDB database that Reporting alone owns (`DbOptions__DatabaseName`, `TimeForCodeReporting` locally). The caller needs a token whose audiences include the Reporting API (user or admin JWT).

### Reporting Endpoints

Every schema, property and declared response status of the Reporting, Donation and Authorization APIs is described in its OpenAPI document; a test fails when one is missing (see `docs/current/testing.md`, documentation completeness check).

| Method | Endpoint | Status | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/v1/reporting/donororganization/{id}/impact-report` | ✅ | Impact report of a donor organization (user or admin JWT); `200` with `{ "hoursPledged": 10, "hoursLogged": 4, "projectsSupported": 1, "projects": [ { "projectId": "...", "hoursPledged": 10, "hoursLogged": 4 } ] }`; only `Active` and `Completed` donations count, projects are listed in the order of their first donation, an organization without counted donations gets zeros and an empty list; `400` for a malformed id or a missing bearer token, `401` without a token, `403` when the caller is neither a member nor an administrator, `404` for an unknown organization, `502` when the Donation API fails or cannot be reached |
| `GET` | `/api/v1/reporting/donororganization/{id}/contribution-history?format=Json\|Csv` | ✅ | Export of the contribution history as a file download (user or admin JWT); `format` is `Json` (default, `application/json`) or `Csv` (`text/csv`); same status codes as the impact report; every contribution, earliest first, deleted ones left out, attributed by the contributor's current affiliation (DEBT-21) |
| `GET` | `/api/v1/reporting/project/{id}/donation-report` | ✅ | Detailed donation report of a project (user JWT of the project's maintainer, or admin JWT); `200` with the schema below; `400` for a malformed id or a missing bearer token, `401` without a token, `403` when the caller is not the maintainer, `404` for an unknown or unpublished project (also for its maintainer), `502` when the Donation API fails or cannot be reached |
| `GET` | `/api/v1/reporting/project/{id}/public-summary` | ✅ | Public summary of a project, anonymous; aggregate totals only (see below), no names, logins or identifiers; `200`, `400` for a malformed id, `404` for an unknown or unpublished project, `502` when the Donation API fails |

Badges, tiers and statistics:

| Method | Endpoint | Status | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/v1/reporting/donororganization/{id}/badges` | ✅ | Badges of a donor organization, anonymous; `200` with `{ "badges": [ { "name": "Bronze", "awardedAt": "2026-11-01T09:00:00+00:00" } ] }` (earliest award first, empty when none). The badge of every tier of recipient type `Organization` whose threshold the hours logged on the organization's Active and Completed donations reached is awarded first, once per tier, also for requests at the same time. `400` for a malformed id, `404` for an unknown organization, `429`, `502` when the Donation API fails |
| `GET` | `/api/v1/reporting/contributor/{id}/badges` | ✅ | Badges of a contributor, anonymous; same response, measured on the total hours the contributor logged themselves against the tiers of recipient type `Contributor`. Only badge names and award dates are exposed. `400`, `404` for an unknown contributor, `429`, `502` |
| `GET` | `/api/v1/reporting/statistics` | ✅ | Public impact statistics, anonymous; `200` with `{ "totalHoursLogged": 20, "organizationsSupported": 2 }`: the hours logged on the Active and Completed donations of all donor organizations and the number of organizations with such a donation; zeros on a new platform; totals only; `429`, `502` |
| `GET` | `/api/v1/reporting/badge-tier?recipientType=Organization\|Contributor` | ✅ | Configured badge tiers, anonymous; `200` with `{ "tiers": [ { "name": "Bronze", "recipientType": "Organization", "thresholdHours": 10 } ] }` ordered by recipient type and threshold; `recipientType` is optional, `400` when invalid |
| `PUT` | `/api/v1/reporting/badge-tier/{recipientType}/{name}` | ✅ | Defines a badge tier or changes the threshold of the tier with that recipient type and name (admin JWT only); body `{ "thresholdHours": 10 }`; `200` with the tier; `400` for a threshold below 1 or a name of 0 or more than 100 characters (the name limit is declared on the route parameter in the OpenAPI document), `409` when another tier of the recipient type already has the threshold, `401` without a token, `403` for a user token. Name and threshold are unique per recipient type; the two recipient types are independent and may share a threshold |
| `DELETE` | `/api/v1/reporting/badge-tier/{recipientType}/{name}` | ✅ | Removes a badge tier (admin JWT only); `204`, `404` for an unknown tier, `401`, `403`; badges already awarded stay |

Embeddable badge images (SVG for a README, anonymous; see [Show your TimeForCode badge](../../README.md#show-your-timeforcode-badge)):

| Method | Endpoint | Status | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/v1/reporting/project/{id}/badge/hours-received.svg` | ✅ | The hours a published project received, for example `120 hours` (green) |
| `GET` | `/api/v1/reporting/project/{id}/badge/progress.svg` | ✅ | The hours logged out of the hours received with the percentage, for example `45 / 120 hours (38%)` (blue), from the same data as the public summary |
| `GET` | `/api/v1/reporting/donororganization/{id}/badge.svg` | ✅ | The highest tier of a donor organization, for example `Gold` |
| `GET` | `/api/v1/reporting/contributor/{id}/badge.svg` | ✅ | The highest tier of a contributor |

Every badge answers `200` with `Content-Type: image/svg+xml`, so a README never shows a broken image. What the right-hand side says:

| Situation | Text | Cache |
| --- | --- | --- |
| A value or a tier | the value or the tier name | `public, max-age=300` |
| A recipient without a badge | `no badge yet` | `public, max-age=300` |
| An unknown, malformed or unpublished project, an unknown or malformed organization | `not found` | `public, max-age=300` |
| An unknown or malformed contributor | `no badge yet`, exactly the image of a known contributor without badges, so the badge does not confirm that an identifier exists | `public, max-age=300` |
| The Donation API fails | `unavailable` | `public, max-age=30` |

The lifetimes are configuration (`BadgeImageOptions:CacheSeconds` and `BadgeImageOptions:UnavailableCacheSeconds`). The routes fall under the `public` rate-limit policy, so too many requests get `429` without an image. A badge shows only the TimeForCode logo, totals, tier names and fixed texts, never names, logins or identifiers, and every text is XML-escaped. Reading a badge awards newly reached badges exactly like the JSON endpoints.

Badges are awarded when they are requested, so a tier added or lowered reaches recipients who already qualify the next time their badges are read; a raised or removed tier takes no badge away. An award is stored once per recipient type, recipient and tier (unique index), so requests at the same time store one award and keep the first award date. The hours come from three anonymous, totals-only endpoints of the Donation API (see Public totals), read without a token.

Project donation report (`donation-report`):

```json
{
  "hoursReceived": 10, "hoursLogged": 4, "progressPercentage": 40,
  "donorCount": 1, "contributorCount": 1,
  "pendingDonations": 0, "activeDonations": 1, "completedDonations": 0, "cancelledDonations": 0,
  "donations": [ { "id": "...", "donorOrganizationId": "...", "status": "Active", "hoursCommitted": 10, "hoursLogged": 4, "createdAt": "2026-10-01T09:00:00+00:00" } ],
  "contributors": [ { "contributorId": "...", "contributorLogin": "alice", "hours": 4 } ]
}
```

Only `Active` and `Completed` donations count as received (`hoursReceived`, `hoursLogged`, `donorCount`); `Pending` and `Cancelled` ones are listed in `donations` and counted per status. `progressPercentage` is hours logged against hours received in whole percent, capped at 100, `0` when nothing was received. `donorCount` counts an organization once and every individual pledge as one donor, because the Donation API exposes no identity for individual donors. `donorOrganizationId` is absent for an individual pledge. `contributors` adds up the hours per contributor, in the order of their first contribution. The public summary (`public-summary`) holds only `hoursReceived`, `hoursLogged`, `progressPercentage`, `donorCount` and `contributorCount`.

Who may read the detailed report: Reporting asks the Donation API `GET /api/v1/Project/{id}/manage` with the caller's token, which answers `200` only for the project's maintainer; an administrator skips that check because the Donation API offers administrators no such read. The donations and contributions are then read from the anonymous Donation endpoints `GET /api/v1/project/{id}/donation` and `.../contribution`, which serve published projects only. Those Donation lists are not paged and capped at 1000 donations and 1000 contributions (the newest) per project, so a larger project gets totals that are too low without an error (DEBT-23). The anonymous `public-summary` has its own rate-limit policy `public`, half the permit limit of `api`, because every call makes two Donation calls.

Export schema (the same values in both formats):

| CSV column | JSON field | Type | Notes |
| --- | --- | --- | --- |
| `ContributionId` | `id` | string | Contribution identifier |
| `ProjectId` | `projectId` | string | Project the hours were logged on |
| `ContributorLogin` | `contributorLogin` | string | GitHub login of the contributor |
| `Hours` | `hours` | integer | Hours logged |
| `GithubReference` | `githubReference` | string or `null` | Issue or pull request URL; empty in CSV, `null` in JSON when none was given |
| `LoggedAt` | `loggedAt` | string | UTC, ISO 8601 (`2026-10-02T07:30:15Z`) |

The CSV has a header row and `\r\n` line endings. Values with a comma, quote or line break are quoted (RFC 4180), and a value starting with `=`, `+`, `-`, `@`, a tab or a carriage return, also behind leading whitespace of any kind, gets a leading `'` so a spreadsheet does not run it as a formula. The JSON is `{ "contributions": [ ... ] }`, an empty list when there are none. Only the CSV is guarded for spreadsheets; the JSON carries the values unchanged, so treat it as raw data and escape it for whatever shows it.

When the Donation API refuses the caller (`401`, `403`, `404`) the Reporting API answers with the same status and a fixed message per status; the text of the Donation response is never passed on.

---

## API Standards

All implemented endpoints follow these conventions:

- Authentication: Bearer token (internal JWT from the Authorization API) in the `Authorization` header. The browser never holds it: the front-end BFF adds it from the server-side session.
- Content type: `application/json`.
- API versioning: URL path prefix (`/api/v1/`).
- Error format: standard ASP.NET Core `ProblemDetails`. Input that violates a declared limit returns `400` with validation problem details (title `One or more validation errors occurred.`, an `errors` entry per parameter).
- Input limits are declared in the OpenAPI document (`minimum`, `maximum`, `minLength`, `maxLength`, `pattern`, `format`) and enforced; generated clients can read them. Property examples come from the XML documentation.
- Rate limiting: rate-limited operations document a `429 Too Many Requests` response. The response carries a `Retry-After` header with the number of seconds to wait.
- API documentation: the OpenAPI document is at `/openapi/v1.json` and the Scalar API reference at `/scalar/v1`, in every environment.
- Root redirect: `GET /` on the Authorization API, the Donation API, the Reporting API and the Identity Provider Mock answers `302` with `Location: /scalar/v1`. It needs no authentication and is not part of the OpenAPI document.

### Declared input limits

| Where | Limit |
| --- | --- |
| Donation: `{id}` of project and donor organization | Exactly 24 hexadecimal characters (`^[0-9a-fA-F]{24}$`); anything else is `400`, not `404` |
| Donation: `pageNumber` / `pageSize` on both list endpoints | 1 to 10000 / 1 to 100 |
| Donation: donor organization `name` | 1 to 200 characters, with at least one non-whitespace character |
| Donation: donor organization `contactEmail` | Email address (`format: email`), at most 254 characters; omit it instead of sending an empty string |
| Donation: donor organization `website` | Absolute http, https or ftp URL (`format: uri`), at most 2048 characters; omit it instead of sending an empty string |
| Donation: request-changes `reason` | 1 to 1000 characters, with at least one non-whitespace character |
| Authorization: `owner` of `GET /api/v1/user/repositories/{owner}/{repo}` | At most 39 characters; letters and digits with single inner hyphens |
| Authorization: `repo` of the same route | At most 100 characters; letters, digits, `.`, `_` and `-`, never just `.` or `..` |
| Authorization: callback `code` and `state` | At most 2048 characters |
| Authorization: admin `bootstrapSecret` / `credentialJson` | At most 256 / 16384 characters |

See [docs/target/api-contracts.md](../target/api-contracts.md) for the full intended API surface including request/response shapes.

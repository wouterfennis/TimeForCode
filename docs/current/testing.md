# Current Testing Strategy

Status: Current

This document describes the test projects that exist today and their scope.

---

## Test Projects

The test suite is split by bounded context and test type.

```mermaid
graph LR
    subgraph Authorization Tests
        SpecTests["Specifications\n(BDD / acceptance)"]
        ApiTests["Api.Tests\n(integration)"]
        ArchTests["Architecture.Tests\n(structural)"]
        InfraTests["Infrastructure.Tests\n(unit)"]
        IdpMock["IdentityProviderMockService\n(test double)"]
    end

    subgraph Donation Tests
        DonSpecTests["Donation Specifications\n(BDD / acceptance)"]
        DonApiTests["Donation Api.Tests\n(integration)"]
        DonArchTests["Donation Architecture.Tests\n(structural)"]
        DonInfraTests["Donation Infrastructure.Tests\n(unit)"]
    end

```

### Authorization — Specifications

**Path**: `tst/Authorization/TimeForCode.Authorization.Specifications`

BDD-style acceptance tests that describe the expected behaviour of the Authorization API from the outside. These tests cover the full authentication flow using the Identity Provider Mock as the external OAuth 2.0 provider.

The features run in parallel (`ExecutionScope.ClassLevel`, one test class per feature file). This is safe because every scenario builds its own host, cookie container, `SessionContext` and fakes.

### Authorization — Api.Tests

**Path**: `tst/Authorization/TimeForCode.Authorization.Api.Tests`

Integration tests that exercise the Authorization API endpoints directly.

### Authorization — Architecture.Tests

**Path**: `tst/Authorization/TimeForCode.Authorization.Architecture.Tests`

Structural tests that enforce the layering and dependency rules of the Authorization bounded context. These tests use [ArchUnitNET](https://archunitnet.readthedocs.io/) to verify that:

- Domain projects do not reference infrastructure.
- Infrastructure does not reference the API.
- Dependencies flow in one direction only.

#### Enforcement scope

All production assemblies in the Authorization bounded context are loaded before each test (via `[TestInitialize]`) in `ArchitectureTestBase`. Each rule is asserted with an `Evaluate(rule)` call that fails the test if any violation is found.

#### Example rules

```csharp
// Domain must not depend on the API layer
Types().That().Are(DomainLayer).Should()
    .NotDependOnAny(ApiLayer)
    .Because("Domain layer should not have references to other layers");

// Application must not depend on Infrastructure
Types().That().Are(ApplicationLayer).Should()
    .NotDependOnAny(InfrastructureLayer)
    .Because("Application layer should not have references to infrastructure layer");

// All MediatR request handlers must live in the Application layer
Types().That().ImplementInterface(typeof(IRequestHandler<>)).Should()
    .ResideInNamespaceMatching(".*\\.Authorization\\.Application\\..*")
    .Because("Command Handlers should always be in the application layer");
```

Adding a new rule is as simple as creating a new `[TestMethod]` in the appropriate test class (`DomainLayerTests`, `ApplicationLayerTests`, or `InfrastructureLayerTests`) and calling `Evaluate(rule)`.

### Authorization — Infrastructure.Tests

**Path**: `tst/Authorization/TimeForCode.Authorization.Infrastructure.Tests`

Unit tests for the Infrastructure layer, covering data access, token storage, and external provider clients.

### Identity Provider Mock Service

**Path**: `tst/Authorization/IdentityProviderMockService`

A lightweight ASP.NET Core application that simulates a GitHub OAuth 2.0 provider. Used during local development and integration tests to avoid requiring a real GitHub OAuth application.

The mock implements:

- `/login/oauth/authorize` — simulates the GitHub authorization redirect.
- `/login/oauth/access_token` — returns a test access token.
- `GET /user` — returns a stub GitHub user profile.
- `GET /user/repos` — returns a list of stub repositories.
- `GET /repos/{owner}/{repo}` — returns repository metadata for any owner/repo combination; used by the Donation API when registering a project locally.

Personas: the authorize page accepts an optional `persona` query parameter, shown instead of `mock-user` and carried through the confirm form and the access token to `GET /user`. Each persona gets a stable, distinct id (hash of the name, at least 1000) and the persona name as login; without a persona the profile stays `johndoe` with id 1. The behaviour is covered by `tst/Authorization/IdentityProviderMockService.Tests`.

### Donation — Specifications

**Path**: `tst/Donation/TimeForCode.Donation.Specifications`

BDD-style acceptance tests for the Donation API. Covers the full project lifecycle: publishing a repository, browsing the project listing, and unpublishing a project, plus pledging hours, the donation lifecycle (activate, cancel, automatic completion) and browsing donations with their progress (`Features/Donations`). Uses an in-memory donation repository next to a `WebApplicationFactory` with Moq and `MockHttp` to stub the MongoDB repositories and the GitHub API service.

The scenarios run sequentially: one shared host serves every scenario and is reset before each one, so parallel execution makes scenarios wipe each other's state (70 to 100 of 213 failed in a trial). The host clears the JwtBearer `Authority` so it does not try to load OpenID metadata from the Development stack; without that, every authenticated scenario took about 1.15 s on Windows.

### Donation — Api.Tests

**Path**: `tst/Donation/TimeForCode.Donation.Api.Tests`

Integration tests for the Donation API. Currently contains the Swagger snapshot test.

### Donation — Architecture.Tests

**Path**: `tst/Donation/TimeForCode.Donation.Architecture.Tests`

Structural tests that enforce the layering and dependency rules of the Donation bounded context, mirroring the Authorization Architecture.Tests. Uses [ArchUnitNET](https://archunitnet.readthedocs.io/) to verify that:

- Domain does not reference Application, Infrastructure, or the API.
- Application does not reference Infrastructure or the API.
- Infrastructure does not reference the API.
- All classes named `*Handler` reside in the Application layer.
- All classes named `*Repository` reside in the Infrastructure layer.

### Donation — Infrastructure.Tests

**Path**: `tst/Donation/TimeForCode.Donation.Infrastructure.Tests`

Unit tests for the Donation Infrastructure layer, covering:

- `GithubRepositoryApiService` — URL parsing (invalid host, wrong segment count), successful metadata mapping, and API error responses (404, 5xx).
- `ProjectRepository` — all CRUD operations including invalid `ObjectId` handling, empty-result paths, duplicate-key exception wrapping into `RepositoryConflictException`, and `GetByGithubUrlAsync`.

---

## Swagger Snapshot Tests — API Contract Gate

The `Api.Tests` project in the Authorization, Donation and Reporting bounded contexts contains a snapshot test:

- `tst/Authorization/TimeForCode.Authorization.Api.Tests/SwaggerTests.cs`
- `tst/Donation/TimeForCode.Donation.Api.Tests/SwaggerTests.cs`
- `tst/Reporting/TimeForCode.Reporting.Api.Tests/SwaggerTests.cs`

Each test reads the generated OpenAPI specification (`.json`) and uses the [Verify](https://github.com/VerifyTests/Verify) library to compare it against a committed `.verified.txt` snapshot. When the API surface changes, the test fails and writes a `.received.txt` diff file next to the snapshot.

### Purpose

This failure is **intentional and deliberate**. It is a review gate, not a test to be silenced. The intent is to force a conscious decision every time the public API contract changes.

### Review checklist

Before accepting a snapshot update, answer every question:

| # | Question | Why it matters |
| - | -------- | -------------- |
| 1 | Was this API surface change intentional, or is it a side-effect of an internal refactor? | Unintentional changes break callers silently. |
| 2 | Does the change remove or rename an existing field or endpoint? | Removals and renames are **breaking changes** for existing clients. |
| 3 | Should a new API version (e.g. `/v2/`) be introduced instead of modifying the existing one? | Breaking changes in a versioned API require a new version so existing callers are not broken. |
| 4 | If fields are added, can they be marked optional to preserve backward compatibility? | Optional new fields are non-breaking; required new fields are breaking. |
| 5 | Does the NSwag-generated client (`src/Authorization/TimeForCode.Authorization.Api.Client/`) need to be reviewed? | NSwag regenerates method names (e.g. `RepositoriesAsync` → `RepositoriesAllAsync`) when endpoints are added; callers of the generated client must be updated. |

If any answer reveals a breaking change, do not accept the snapshot silently. Decide on the appropriate response (versioning, optional fields, or explicit deprecation) before updating the snapshot.

### Accepting a snapshot update

Once the review is complete and the change is confirmed as intentional and safe:

```powershell
# Replace the committed snapshot with the newly generated one
Copy-Item `
  tst/<Module>/TimeForCode.<Module>.Api.Tests/SwaggerTests.Verify_GeneratedSwaggerFile_ShouldNotChangeUnlessIntended.received.txt `
  tst/<Module>/TimeForCode.<Module>.Api.Tests/SwaggerTests.Verify_GeneratedSwaggerFile_ShouldNotChangeUnlessIntended.verified.txt `
  -Force
```

Commit the updated `.verified.txt` alongside the code change that caused it, so the diff is reviewable in the pull request.

### Documentation completeness check

`OpenApiDocumentationCheck.FindGaps(openApiJson)` in `tst/Shared/TimeForCode.Shared.ApiDocs/` reads a generated OpenAPI document and returns one line per gap. It reports:

- a schema without a description,
- a schema property without a description,
- an operation parameter or request body without a description,
- a documented response whose description is missing or exactly the HTTP reason phrase the generator fills in (`OK`, `Bad Request`, ...). A description that equals the reason phrase says nothing about the endpoint, so it counts as missing on purpose; state what the status means for that operation.

The framework's own `ProblemDetails` schemas are exempt. The rules are tested in `tst/Shared/TimeForCode.Shared.Tests/ApiDocs/OpenApiDocumentationCheckTests.cs` against a deliberately undocumented sample document.

The Reporting, Donation and Authorization APIs run the check in `SwaggerTests.Verify_GeneratedSwaggerFile_ShouldBeFullyDocumented`. To switch it on for another API, reference `TimeForCode.Shared.ApiDocs` from its `Api.Tests` project and add the same test with that API's `.json` file; the check is not copied.

The Donation API also has an architecture rule (`ApiLayerTests`): every type a controller action declares with `[ProducesResponseType]` must be defined in the Donation API project (framework types such as `ProblemDetails` are allowed). Controllers map the `*Result` and `*Dto` types of the Commands project to response models in `V1/Models` instead of returning them, so the API contract does not follow internal types.

To satisfy the check:

- Give every response type and request/response property an XML `<summary>`, and every action parameter a `<param>`. Enums need their own `<summary>` and a `<summary>` per member, and the project that declares them needs `GenerateDocumentationFile` (the Reporting, Donation and Authorization `Values` projects and `TimeForCode.Shared` set it).
- Enums need no converter attribute for their documentation: every API is configured with the shared `AddStringEnumValues` schema transformer (`CreateDefaultOpenApiOptions`), so each enum is documented as a string schema listing its names, matching the `JsonStringEnumConverter` that `AddDefaultControllers` registers for the wire format.
- Describe every status an operation declares with `[ProducesResponseType]` using `<response code="..."> ... </response>` on the action, stating what the status means for that endpoint.
- Rebuild the Api project so the `.json` is regenerated, then review the snapshot diff as above.

---

## Admin Actions on a Running Stack

Admin actions (approve, request changes) need an admin token, and the real admin login requires a WebAuthn passkey. On the local stack, `scripts/start-local.ps1` sets a random `TEST_ADMIN_ACCESS_SECRET` (or uses the one already in your environment, which must be at least 16 characters), and the compose file then enables the test-only admin endpoint:

```powershell
$env:TEST_ADMIN_ACCESS_SECRET = "my-local-admin-secret"
.\scripts\start-local.ps1
Invoke-RestMethod -Method Post -Uri http://localhost:8080/api/v1/test-admin-access/token `
  -ContentType application/json -Body '{"secret":"my-local-admin-secret"}'
```

Use the returned `token` as a bearer token on the Donation API. A plain `podman compose up` leaves the variable unset, so the endpoint stays disabled (`404`) and only the passkey flow exists. The token is marked `amr=test`, lasts at most 15 minutes and has no refresh token. The Specifications cover the endpoint and the startup guard in `Features/TestAdminAccess`; an automated live scenario that approves and requests changes is planned under #141.

---

## Seeding the Local Stack

`tools/TimeForCode.Seeder` is a console application that fills a freshly started local stack with deterministic demo data. It calls the real APIs through the generated NSwag clients (the Reporting API has none, so the badge tiers go through a small hand-written client), so it creates only states the application can produce. It sits outside `src/` and nothing references it.

It signs in as fixed personas through the mock identity provider (`alice-contributor`, `bob-contributor`, `carol-contributor`, `maya-maintainer`, `marco-maintainer`, `dana-donor`, `dirk-donor`) and as the administrator through the test-only admin token endpoint. Each persona name selects a stable mock user (see [Identity Provider Mock Service](#identity-provider-mock-service)). The scenarios run in this fixed order:

| Scenario | Result |
| --- | --- |
| `donor-organizations` | Two donor organizations, Acme Software and Globex Engineering |
| `contributor-profiles` | Profiles with role, skills and hours, affiliated with the organizations |
| `project-lifecycle` | One project each in draft, pending approval, approved (twice), changes requested (with reason) and archived |
| `donations` | Active organization and individual donations, a pending one and a cancelled one |
| `contributions` | Logged hours, one corrected contribution and one deleted contribution |
| `anonymised-contributor` | A contributor who logged hours and then deleted the account |
| `badge-tiers` | Badge tiers through the Reporting API, defined by the administrator after the donations and contributions: organization Silver at 5 and Gold at 10 hours, contributor Bronze at 5 and Silver at 8 hours |

### Story lines in the data

The scenarios build on each other, so the data tells connected stories you can follow in the UI:

| Story line | What happens |
| --- | --- |
| Acme sponsors the toolkit | Dana (Acme Software) pledges 40 hours to Maya's approved project `approved-toolkit`; the donation is active. Alice and Bob, also Acme members, log hours on it |
| A corrected and a deleted entry | Alice logs 8 hours and corrects them to 4; Bob logs 2 hours by mistake and deletes them. Both show how correction and soft deletion look |
| The contributor who left | Carol logs 3 hours on the toolkit and then deletes the account; the hours stay, attributed to a generic deleted user |
| Globex backs the library | Dirk (Globex Engineering) pledges 25 hours to Marco's `second-approved-library`, active; Bob logs 6 hours there. Dirk's 15-hour pledge on the toolkit is cancelled |
| An individual donor | Alice pledges 5 hours to the library as herself and leaves the donation pending |
| Badges for the seeded hours | Acme has 12 logged hours and earns Gold, Globex has 6 and earns Silver; Alice has 9 hours and earns Silver, Bob has 6 and earns Bronze, and the deleted user's 3 hours stay below the first tier (see [Trying the badges locally](#trying-the-badges-locally)) |
| Maya's other projects | `draft-notes` is not submitted, `pending-parser` waits for the administrator, `needs-work-cli` was returned with a reason and `archived-legacy` was approved and then archived |

The API has no rejection state, so the administrator's decisions are approving and returning a project with a reason; the archived project stands in for a rejected one.

```powershell
$env:TEST_ADMIN_ACCESS_SECRET = "my-local-admin-secret"   # before .\scripts\start-local.ps1
$env:TIMEFORCODE_LIVE_TEST_ADMIN_SECRET = $env:TEST_ADMIN_ACCESS_SECRET
dotnet run --project tools/TimeForCode.Seeder
```

The defaults match the local compose stack (Authorization `http://localhost:8080`, Donation `http://localhost:8082`, Reporting `http://localhost:8083`, login redirect `http://localhost:8084`). Override them with `--authorization-url`, `--donation-url`, `--reporting-url`, `--redirect-uri` and `--admin-secret`, or with the `TIMEFORCODE_LIVE_*` variables of the live tier; arguments win. Prefer the environment variable for the secret, because an argument shows up in the process list and the shell history. The seeder fails with a message when the admin secret is missing, when an API does not answer or when the stack refuses the admin token.

The data is the same on every run against a fresh stack, but the seeder is not idempotent: a second run against a seeded stack fails on duplicate names and repositories. Reset by dropping the Mongo volume: `.\scripts\start-local.ps1 -ResetData`. The ordering, persona selection and each scenario's calls are unit-tested without a stack in `tst/Seeder/TimeForCode.Seeder.Tests`.

---

## Trying the badges locally

A manual check of the embeddable badge images (#190) against the local stack, seeded with the data above. Use a fresh stack, because the seeder is not idempotent:

```powershell
$env:TEST_ADMIN_ACCESS_SECRET = "my-local-admin-secret"
$env:TIMEFORCODE_LIVE_TEST_ADMIN_SECRET = $env:TEST_ADMIN_ACCESS_SECRET
.\scripts\start-local.ps1 -ResetData
dotnet run --project tools/TimeForCode.Seeder
```

The next script looks up the identifiers and writes a Markdown page with every badge variant. Set `$unpublished` to the identifier of a project that is not `Active`, for example `draft-notes` from `GET /api/v1/maintainer/me/projects` as Maya (see [Admin Actions on a Running Stack](#admin-actions-on-a-running-stack) for tokens), or leave it empty to skip that row:

```powershell
$donation = 'http://localhost:8082'
$reporting = 'http://localhost:8083'
$unpublished = ''

$projects = (Invoke-RestMethod "$donation/api/v1/project").projects
$toolkit = $projects | Where-Object { $_.fullName -like '*approved-toolkit' } | Select-Object -First 1
$library = $projects | Where-Object { $_.fullName -like '*second-approved-library' } | Select-Object -First 1
$acme = (Invoke-RestMethod "$donation/api/v1/donororganization").organizations | Where-Object name -eq 'Acme Software'

$hours = @{}
foreach ($project in $toolkit, $library) {
    foreach ($c in (Invoke-RestMethod "$donation/api/v1/project/$($project.id)/contribution").contributions) { $hours[$c.contributorId] += $c.hours }
}
$ranked = $hours.GetEnumerator() | Sort-Object Value -Descending   # 9 hours, 6 hours, 3 hours

$badge = @(
    @('Project hours received', "project/$($toolkit.id)/badge/hours-received.svg"),
    @('Project progress', "project/$($toolkit.id)/badge/progress.svg"),
    @('Organization tier (Acme, Gold)', "donororganization/$($acme.id)/badge.svg"),
    @('Contributor tier (9 hours, Silver)', "contributor/$($ranked[0].Key)/badge.svg"),
    @('Contributor tier (6 hours, Bronze)', "contributor/$($ranked[1].Key)/badge.svg"),
    @('Contributor without a badge (3 hours, no badge yet)', "contributor/$($ranked[2].Key)/badge.svg"),
    @('Unknown contributor (the same image as the row above)', 'contributor/000000000000000000000000/badge.svg'),
    @('Unknown project (not found)', 'project/000000000000000000000000/badge/hours-received.svg'),
    @('Malformed project identifier (not found)', 'project/not-an-id/badge/hours-received.svg'),
    @('Unknown organization (not found)', 'donororganization/000000000000000000000000/badge.svg')
)
if ($unpublished) { $badge += ,@('Unpublished project (not found)', "project/$unpublished/badge/hours-received.svg") }

$page = $badge | ForEach-Object { "| $($_[0]) | ![$($_[0])]($reporting/api/v1/reporting/$($_[1])) |" }
Set-Content "$env:TEMP\badges-preview.md" (@('| Badge | Image |', '| --- | --- |') + $page)
code "$env:TEMP\badges-preview.md"   # then open the Markdown preview
```

The images load from `http://localhost:8083`; if the preview shows none, allow insecure local content in the preview (command "Markdown: Change preview security settings"). Expect the project badges to read `40 hours` and `12 / 40 hours (30%)`, Acme to read `Gold`, the three contributors to read `Silver`, `Bronze` and `no badge yet`, and every unknown, malformed or unpublished target to read `not found`. The unknown contributor and the contributor without a badge must look identical.

Headers, rate limit and the unavailable badge (the local stack allows 600 public requests a minute per address):

```powershell
$url = "$reporting/api/v1/reporting/project/$($toolkit.id)/badge/hours-received.svg"
curl.exe -i $url                          # 200, Content-Type: image/svg+xml, Cache-Control: public, max-age=300
1..700 | ForEach-Object { curl.exe -s -o NUL -w "%{http_code}\n" $url } | Group-Object   # 200 first, then 429
podman compose stop donation-api
curl.exe -i $url                          # 200, an "unavailable" badge, Cache-Control: public, max-age=30
podman compose start donation-api
```

Wait a minute after the rate-limit run before the next check, because the window is a minute. Record the outcome in the implementation log of the issue.

---

## Running Tests

```powershell
# From the repository root — excludes E2E tests that require the full Docker stack
dotnet test --filter "TestCategory!=E2E"
```

All non-E2E tests pass as of the current implementation state. The CI pipeline runs the full test suite on every pull request via GitHub Actions using the same filter.

### CI test categorisation

A single `dotnet test --filter "TestCategory!=E2E"` command is sufficient for the current test mix. Unit, integration, architecture, and BDD specification tests all complete in under 30 seconds total, so per-type filtering provides no practical triage benefit. The filter is retained so that any future browser-level E2E tests that need a running compose stack can be tagged `E2E` and skipped.

Should a need arise to isolate failures by type (e.g. slow infrastructure tests blocking fast unit feedback), apply `[TestCategory("Integration")]` / `[TestCategory("Architecture")]` attributes and extend the `--filter` expression. No changes to the CI workflow files are required to support this.

### Live tier (`@live` scenarios)

A Reqnroll scenario tagged `@live` runs unchanged in two hosts. By default it runs in-process on `TimeForCodeWebApplicationFactory`, so the default `dotnet test` run behaves as before. When the module's base-URL environment variable is set, the `[BeforeScenario]` hook in `Steps/Hooks.cs` instead builds an `HttpClient` against that URL (`Mocking/LiveHost.cs`) and skips the factory.

| Module | Environment variable | Local compose URL |
| --- | --- | --- |
| Authorization | `TIMEFORCODE_LIVE_AUTHORIZATION_URL` | `http://localhost:8080` |
| Donation | `TIMEFORCODE_LIVE_DONATION_URL` | `http://localhost:8082` |
| Reporting | `TIMEFORCODE_LIVE_REPORTING_URL` | `http://localhost:8083` |

```powershell
podman compose up -d
$env:TIMEFORCODE_LIVE_AUTHORIZATION_URL = 'http://localhost:8080'
dotnet test tst/Authorization/TimeForCode.Authorization.Specifications --filter "TestCategory=live"
```

Reqnroll turns the `@live` tag into the MSTest category `live`, so `--filter "TestCategory=live"` selects exactly these scenarios. Only tag a scenario `@live` when its steps need nothing from the in-process host: steps that resolve a mock or in-memory repository from `IServiceProvider` fail on a live host with a message naming the missing service. Signing JWTs with the test key does not work live either; use the test-only admin token (see above) instead.

#### Donation live scenarios

The Donation Specifications run real scenarios against the compose stack with real Mongo. `Given The user has an access token` and `Given The user has an administrator access token` switch to real tokens on a live host (`tst/Shared/TimeForCode.Shared.Live/LiveAuthentication.cs`):

- **User token:** a login round trip through the Authorization API and the mock identity provider, the same path as the smoke test. It proves a JWT issued by the Authorization API is accepted by the Donation API. The mock always signs in the same user.
- **Administrator token:** the test-only admin endpoint (see above), which needs the stack's secret.

| Environment variable | Purpose |
| --- | --- |
| `TIMEFORCODE_LIVE_AUTHORIZATION_URL` | Authorization API base URL, needed by every scenario that signs in |
| `TIMEFORCODE_LIVE_TEST_ADMIN_SECRET` | The `TEST_ADMIN_ACCESS_SECRET` the stack was started with, needed to approve projects |
| `TIMEFORCODE_LIVE_CLIENT_REDIRECT_URI` | Optional redirect URI of the login, default `http://localhost:8084` |

#### CI job

The `live` job in `.github/workflows/pullRequest.yaml` runs on every pull request to `main`, in parallel with `build`. It builds and starts the backend services of the compose stack (not the front end) in the background, polls the Authorization API, identity provider mock, Donation API and Reporting API until each answers (three minutes per service at most; the Reporting API counts as up on a 401 from its report endpoint), then runs `scripts/smoke-test.ps1 -ContainerCli docker` and `dotnet test` on the Donation and Reporting Specifications with `TestCategory=live`. A failing smoke check or live scenario fails the job. The stack's admin secret is random per run and masked in the log, so no repository secret is needed.

On failure the job uploads the artifact `live-tier-diagnostics` with the container logs (`compose-logs.txt`) and the `.trx` results. The stack is always torn down, volumes included.

Duration: about 2 minutes in pull request runs (2026-10-24: 2m28s on the first run, 1m53s once the Authorization image build stopped waiting for Mongo; both with a cold image build, a 10/10 smoke test and 14 live scenarios). That is well under the ten minute budget, so the job stays on every pull request; if later runs exceed roughly ten minutes, move the trigger from `pull_request` to a nightly `schedule` instead. The job has a 30 minute timeout.

The image build logs `warn` lines about the data protection key ring (no encryptor, keys stored in the container). They come from the build-time OpenAPI document generation, which starts the app without a database, and are not failures of the job. The Authorization API skips its database-backed key ring during that generation (entry assembly `GetDocument.Insider`), so the build no longer waits 30 seconds for a Mongo that is not there.

```powershell
$env:TEST_ADMIN_ACCESS_SECRET = 'choose-a-secret'
podman compose up -d
$env:TIMEFORCODE_LIVE_DONATION_URL = 'http://localhost:8082'
$env:TIMEFORCODE_LIVE_AUTHORIZATION_URL = 'http://localhost:8080'
$env:TIMEFORCODE_LIVE_TEST_ADMIN_SECRET = $env:TEST_ADMIN_ACCESS_SECRET
dotnet test tst/Donation/TimeForCode.Donation.Specifications --filter "TestCategory=live"
```

A scenario that needs real persistence carries `@liveonly` next to `@live`: the in-process run reports it as skipped (the mocks cannot store data), the live run executes it. The live steps live in `Steps/LiveProjectSteps.cs` and `Steps/LiveDonorOrganizationSteps.cs` and use only the API. Reruns pass because every scenario registers a project or donor organization with a unique name, and an `@liveonly` clean-up archives the active project and deletes the donor organization.

Covered live: contributor profile (including the Auth-issued JWT), project publishing, project search (an approved project is found, a draft is not), contributions, donation pledges and donor organizations, plus the unauthenticated rejections.

#### Reporting live scenarios

The Reporting Specifications reuse the live sign-in through the shared `TimeForCode.Shared.Live` library (`LiveAuthentication`, `LiveTokenCache`; its tests are in `TimeForCode.Shared.Tests`) and need the same variables plus `TIMEFORCODE_LIVE_REPORTING_URL` and `TIMEFORCODE_LIVE_DONATION_URL`. On a live host `There is a donor organization on the time for code platform` registers a unique organization through the Donation API with its own token and an `@live` clean-up deletes it as administrator. Covered live: the anonymous 401, the unknown organization 404, the non-member 403 relayed from the Donation API, the administrator export of a registered organization, and the administrator impact report of a registered organization (`@liveonly`). Scenarios that need a membership, donations or logged hours stay in-process, because membership is self-declared in the Donation context and cannot be arranged through its API without further steps.

### Front-end tests

The React SPA (`src/Frontend/TimeForCode.Frontend`) is tested with Vitest, Testing Library and axe (accessibility assertions) in a jsdom environment. Run from that directory: `npm run lint`, `npm run typecheck`, `npm run test:coverage` and `npm run build`, or `npm run verify` for `check:api`, lint, typecheck, tests and build in one go. Components that call the API are tested against a stubbed `fetch` (loading, empty and error states of the project list). `npm run check:api` regenerates `src/api/donation.d.ts` from the Donation OpenAPI snapshot and fails when the committed copy differs. Coverage is written as `coverage/lcov.info` (v8 provider); `src/main.tsx` and the test files are excluded.

### Browser E2E tests (front-end)

Playwright tests in `src/Frontend/TimeForCode.Frontend/e2e/` (`*.e2e.ts`) drive a real browser against a running local stack. They run on demand only, never in the pull-request workflow, and Vitest does not pick them up.

1. Start the stack: `.\scripts\start-local.ps1`. Add `-ResetData` when the stack has been seeded before, because the seeder is not idempotent.
2. For the tests that read data (`home.e2e.ts`; the shell smoke tests and `projects.e2e.ts`, which answers the project list itself with thirty sample projects, need none): fill it with demo data, `dotnet run --project tools/TimeForCode.Seeder` (see [Seeding the Local Stack](#seeding-the-local-stack)). The tests never call the seeder themselves.
3. From `src/Frontend/TimeForCode.Frontend`, once after installing: `npx playwright install chromium`. Then run `npm run test:e2e`.

The tests open the SPA through the BFF on `http://localhost:8084`; set `E2E_BASE_URL` to test another instance, such as the Vite dev server. Set `PW_CHANNEL=chrome` to use the installed Chrome when Playwright's own browser cannot be installed or started. Every page is checked with axe for WCAG 2.2 AA, colour contrast included, through the `axeViolations` helper in `e2e/accessibility.ts`. A failed test keeps a trace in `test-results/`; open it with `npx playwright show-trace <path>`.

### Lighthouse budgets (front-end)

`npm run test:lighthouse` (Lighthouse CI, `lighthouserc.json`) loads the home page, `/projects` and an unknown address from the running local stack three times each, with Lighthouse's mobile emulation, and fails when the median misses a budget: performance score at least 90, Largest Contentful Paint at most 2.5 s, Total Blocking Time at most 200 ms, Cumulative Layout Shift at most 0.1. It runs on demand, like the E2E tests, against the BFF on port 8084, so compression and caching are measured as visitors get them. The HTML reports land in `.lighthouseci/reports/`. Set `CHROME_PATH` to the installed Chrome when Lighthouse cannot find one.

With the seeder's demo data the home page misses the Largest Contentful Paint budget: those projects do not exist on GitHub, which then serves placeholder images of about 500 kB instead of the usual 40 to 80 kB. Measure the home page with projects that exist on GitHub.

The JavaScript size budget (`npm run size`) runs in CI; see [architecture](../frontend/architecture.md#routing-and-app-shell).

### Performance history (front-end)

The `performance` job ("Performance measurements") in `build.yaml` and `pullRequest.yaml` builds the SPA and runs `npm run benchmark`: Lighthouse (mobile, three runs) on `/` and `/projects`, served from `dist/` by Lighthouse CI's own static server, and size-limit. `scripts/benchmark-data.mjs` turns the results into three sets for [github-action-benchmark](https://github.com/benchmark-action/github-action-benchmark): bundle sizes (kB gzip), Lighthouse timings (LCP, TBT, CLS) and Lighthouse scores (performance, accessibility, best practices).

- On `main` the job appends the numbers to the `performance-data` branch (it creates that branch on its first run). The `Documentation Site` workflow runs after main's CI and publishes the charts at `/performance/` on the GitHub Pages site. The page is `docs/performance/index.html`, the action's default page with dark colours and a dashed line per budget: a limit (red) on lower-is-better charts, a goal (green) on higher-is-better ones. `scripts/benchmark-budgets.mjs` reads those budgets from `.size-limit.json` and `lighthouserc.json`, so the lines follow the checks.
- On a pull request the job compares its numbers with main's latest and writes the table to the run's job summary. It stores nothing and fails on nothing; the size budget (`npm run size`) is the only gate.
- These Lighthouse numbers come from a shared CI machine and a static server without the BFF (no API, no security headers), so they show trends, not what visitors get. The on-demand budgets above measure the real stack.

### Documentation site build

The `Documentation Site` workflow (`.github/workflows/docs-site.yaml`) runs on pull requests that touch `docs/`. It runs `likec4 validate` on the architecture model in `docs/architecture/likec4/` and builds the Jekyll docs and the model. The pull request run does not deploy; the Pages artifact upload and the deploy happen only on push to `main`.

The `Brand Assets` workflow (`.github/workflows/brand-assets.yaml`) runs on pull requests and pushes to `main` that touch `docs/branding/`. It builds the brand kit with `build.mjs`, fails when the committed SVGs in `docs/branding/svg/` differ from the build output, and uploads the SVGs, PNGs and `favicon.ico` as the `brand-assets` artifact. The PNGs and the favicon are not committed.

### E2E tests

The `frontend` job ("Front-end checks") in `pullRequest.yaml` and `build.yaml` runs `npm ci --ignore-scripts`, the "API types up to date" check (`check:api`), lint, typecheck, tests with coverage and the build. It uploads the lcov file as the `frontend-coverage` artifact, which the `build` job (`needs: frontend`) downloads before the SonarCloud scan end. The scan end step ignores `sonar.log.level`, so its output is filtered to warnings, errors and the result lines. The scan start excludes verified snapshots, the generated front-end API types and `obj` folders from analysis. On `main`, `release-please` also depends on this job.

### Specification baseline

Scenario, step and line counts of the Reqnroll projects, and how to regenerate them with `scripts/step-catalog.ps1`: [reqnroll-baseline.md](reqnroll-baseline.md).

---

## Known Gaps

| Area | Gap |
| --- | --- |
| Matchmaking | No test coverage (feature not implemented) |
| Performance | No load or stress tests; page speed is measured by the on-demand Lighthouse budgets and tracked over time on `main` |
| Security | No automated penetration tests or DAST coverage |
| E2E | The browser suite covers the app shell, the home page and the error pages; each next Phase 1 page adds its own scenarios |

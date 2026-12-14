# ![TimeForCode](docs/branding/svg/logo-lockup.svg)

[![Continuous Integration](https://github.com/wouterfennis/TimeForCode/actions/workflows/build.yaml/badge.svg)](https://github.com/wouterfennis/TimeForCode/actions/workflows/build.yaml)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_TimeForCode&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=wouterfennis_TimeForCode)
[![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_TimeForCode&metric=code_smells)](https://sonarcloud.io/summary/new_code?id=wouterfennis_TimeForCode)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_TimeForCode&metric=coverage)](https://sonarcloud.io/summary/new_code?id=wouterfennis_TimeForCode)
[![Vulnerabilities](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_TimeForCode&metric=vulnerabilities)](https://sonarcloud.io/summary/new_code?id=wouterfennis_TimeForCode)
[![Reliability Issues](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_TimeForCode&metric=software_quality_reliability_issues)](https://sonarcloud.io/summary/new_code?id=wouterfennis_TimeForCode)
[![Security Issues](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_TimeForCode&metric=software_quality_security_issues)](https://sonarcloud.io/summary/new_code?id=wouterfennis_TimeForCode)
[![Maintainability Issues](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_TimeForCode&metric=software_quality_maintainability_issues)](https://sonarcloud.io/summary/new_code?id=wouterfennis_TimeForCode)

**TimeForCode** is a community platform that connects companies and individuals willing to donate developer time to open-source projects. Organizations pledge hours, open-source projects list their needs, and the platform handles matchmaking, tracking, and impact reporting.

> Full documentation lives in [docs/](docs/index.md).

---

## Table of Contents

- [About the Project](#about-the-project)
- [Current Status](#current-status)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Running with Real GitHub API](#running-with-real-github-api)
- [Show your TimeForCode badge](#show-your-timeforcode-badge)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

---

## About the Project

TimeForCode makes it easy for companies to give back to open source in a structured, transparent way. Rather than ad-hoc contributions, organizations register their available developer hours, choose open-source projects to support, and contributors log time against those donations. Projects get the help they need; companies get a transparent record of their open-source investment.

This repository contains:

- **Authorization API** — OAuth 2.0 login via GitHub, JWT issuance and refresh.
- **Donation API** — Project registration, donation management, and contribution tracking.
- **Front-end** — React single-page application for donors, contributors, and project maintainers.
- **Infrastructure** — Docker Compose local setup.
- **Documentation** — Architecture (Arc42), product requirements, and implementation guides.

---

## Current Status

The platform is under active development. The following areas are production-ready or near-complete:

- GitHub OAuth 2.0 authentication with internal JWT issuance and refresh.
- User account creation and linking to external identity providers.
- Project registration: publish, list, view, and unpublish GitHub repositories as projects.

The following areas are in progress:

- The donation lifecycle (pledge, tracking, state transitions).
- Contributor hour allocation and time tracking.
- Matchmaking between donated hours and project needs.
- Reporting and impact dashboards.

See [docs/current/capability-status.md](docs/current/capability-status.md) for the full implementation status.

---

## Tech Stack

| Concern | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Backend | ASP.NET Core (.NET) |
| Database | MongoDB |
| Authentication | OAuth 2.0 (GitHub), JWT (RSA-signed) |
| Containerisation | Podman, Docker Compose |
| Infrastructure | Docker Compose (local) |
| CI/CD | GitHub Actions |
| Code quality | SonarCloud |
| API documentation | Swagger / OpenAPI |

---

## Getting Started

### Prerequisites

- [Podman](https://podman.io/docs/installation) 4.x or later (Docker Desktop is not used in this project)
- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10) (for running tests and local development outside containers)
- [Node.js 26](https://nodejs.org/) (for the front-end; the version is pinned in `src/Frontend/TimeForCode.Frontend/.nvmrc`)

### Run locally

```powershell
.\scripts\start-local.ps1
```

The script sets a random `TEST_ADMIN_ACCESS_SECRET`, which enables the test-only admin token endpoint on the local stack (see [testing](docs/current/testing.md#admin-actions-on-a-running-stack)). A plain `podman compose up` leaves it unset and the endpoint disabled.

> On Windows this script automatically starts the Podman machine if it is not already running, so you do not need to run `podman machine start` manually. On Linux and macOS it calls `podman compose up --build` directly.

| Service | URL |
| --- | --- |
| Authorization API | <http://localhost:8080> |
| Donation API | <http://localhost:8082> |
| Identity Provider Mock | <http://localhost:8081> |

Start the front-end separately with `npm ci` and `npm run dev` in `src/Frontend/TimeForCode.Frontend`; it runs on <http://localhost:5173>. See its [README](src/Frontend/TimeForCode.Frontend/README.md).

### Verify the stack

The smoke-test script is a true smoke tier: about a dozen checks that prove the stack is up and wired (service availability, OIDC discovery, login round trip, the Auth API JWT accepted by the Donation API, one Mongo-backed write and read, the data protection key ring in the database, and the front-end: the SPA, the 404 for a missing asset and the security headers). It finishes well within a minute. Feature-level behaviour is covered by the Reqnroll specifications, not by this script:

```powershell
.\scripts\smoke-test.ps1
```

All checks should report `[PASS]`. Each run registers one new `Draft` project in the local database. The script exits with code `0` on success.

See [docs/current/deployment-status.md](docs/current/deployment-status.md) for environment details and configuration.

---

## Running with Real GitHub API

By default the local stack uses an identity-provider-mock service so no real GitHub credentials are needed. When you want to exercise the actual GitHub OAuth flow and REST API, use the provided compose override.

### Setup

1. Create a GitHub OAuth App at <https://github.com/settings/developers>
   - Set **Authorization callback URL** to `http://localhost:8080/api/v1/authentication/callback`
2. Copy the example env file and fill in your credentials:

```powershell
Copy-Item .env.real-github.example .env.real-github
# then edit .env.real-github and set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET
```

1. Start the stack without the identity-provider-mock:

```powershell
podman compose -f docker-compose.yaml -f docker-compose.real-github.yml --env-file .env.real-github up --build
```

> `.env.real-github` is listed in `.gitignore` and will never be committed.

---

## Show your TimeForCode badge

Projects, donor organizations and contributors can show their standing in a GitHub README with a small image that updates itself and needs no login. Replace `<host>` with the address of the Reporting API (locally `http://localhost:8083`) and `<id>` with the identifier of the project, donor organization or contributor:

```markdown
![TimeForCode hours received](https://<host>/api/v1/reporting/project/<id>/badge/hours-received.svg)
![TimeForCode progress](https://<host>/api/v1/reporting/project/<id>/badge/progress.svg)
![TimeForCode organization](https://<host>/api/v1/reporting/donororganization/<id>/badge.svg)
![TimeForCode contributor](https://<host>/api/v1/reporting/contributor/<id>/badge.svg)
```

An unknown, malformed or unpublished target shows a neutral "not found" badge and a recipient without a badge shows "no badge yet", so the image never breaks. Responses are cached for five minutes (30 seconds while the Donation API is unavailable) and fall under the public rate limit. Only totals and tier names appear. Details and status codes: [API surface](docs/current/api-surface.md#reporting-api); how it looks: [design and examples](docs/target/embeddable-badges.md).

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) before submitting a pull request.

Before submitting:

- Ensure all automated checks and tests pass.
- Document any new functionality or API changes in the relevant `docs/` file.
- Any architectural change must update the relevant [Arc42 section](docs/architecture/arc42/README.md).

---

## License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.

The MIT License does not cover the logo and brand assets in [docs/branding/](docs/branding/). They are licensed under [CC BY-ND 4.0](docs/branding/LICENSE.md), and the name and logo are trademarks of Wouter Fennis.

---

## Contact

Wouter Fennis — [@wouterfennis](https://github.com/wouterfennis)

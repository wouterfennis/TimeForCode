# Page Specifications

Status: Mixed

Each entry states the purpose, data source, required states, and a low-fidelity wireframe. Wireframes show structure and priority, not final visuals. Field names come from the OpenAPI snapshots; check them before building.

Every page must implement these states: **loading** (skeleton, not a spinner alone), **empty**, **error with retry**, and where relevant **unauthorized**. See [information architecture](information-architecture.md#access-rules-in-the-ui).

Keep these `data-testid` values; the E2E tests rely on them: `project-list`, `project-tile`, `project-link`, `user-name`, `login-handle`, `logout-link`, `new-user-welcome`, `not-logged-in-message`, `admin-nav-link`.

---

## Home — `/`

**Purpose**: explain the product in one screen and route each persona to their next step.
**Personas**: all (see [Personas and Journeys](../target/personas-and-journeys.md)).
**Data**: session status (`GET /bff/session`) for the greeting; the thirty newest active projects (`GET /api/v1/project`), the hours logged per featured project (`GET /api/v1/reporting/project/{id}/public-summary`) and the platform totals (`GET /api/v1/reporting/statistics`).

```text
+--------------------------------------------------------------+
| [Logo] TimeForCode        Projects      [Sign in with GitHub]|
+--------------------------------------------------------------+
|  Donate developer time to open source.          (spotlight)  |
|  [Browse projects]                                           |
|                                                              |
|  Featured projects (up to 3 cards)                           |
+--------------------------------------------------------------+
|  Recently added (up to 8 cards, scrolls sideways)     [<][>] |
+--------------------------------------------------------------+
|  How it works:  1 Find   2 Pledge   3 Track                  |
+--------------------------------------------------------------+
|  Popular on GitHub (up to 8 cards, scrolls sideways)  [<][>] |
+--------------------------------------------------------------+
|  Our impact so far:  hours logged   organizations supported  |
+--------------------------------------------------------------+
```

- The spotlight shows the image of the featured project that has the pointer or the keyboard focus. The featured projects are always on one line; on phones and tablets that line scrolls sideways and the spotlight follows the card in view.
- Rows of projects take turns with the other sections. "Recently added" holds the newest projects after the featured ones; "Popular on GitHub" holds the ones with the most stars among the rest of the thirty. No project shows twice.
- A row scrolls sideways by touch, trackpad, keyboard focus or its two buttons; the buttons are hidden when all cards fit. Cards in a row show no hours, because each would need its own request. Their images load when they come near the visible part of the page.
- The featured projects and the rows are left out when they are empty, and the totals while nobody has logged hours. When the Reporting API fails, the page shows without its numbers.
- A card links to GitHub in a new tab until the project detail page exists. "List your project" and the links to Profile and the admin sign-in are added together with their pages.
- Signed-in variant: greeting with the user name. Sign out is in the account menu of the header.
- A new user (first login) sees a one-time welcome message on whichever page they land, until they dismiss it; it links to the profile once that page exists. The signal is `isNewUser` in the response of `GET /bff/session`; it is `true` for five minutes after the first sign-in (see [authentication flow](../authentication/authentication_flow_design.md#the-first-login-signal)).
- Once it exists, the admin passkey sign-in is intentionally low-key (footer or a separate link), not a primary call to action.

## Project list — `/projects`

**Purpose**: let a visitor find a project worth supporting.
**Data**: `GET /api/v1/project` (anonymous) with `pageNumber`, `pageSize`, `searchText` and `language`.

```text
+--------------------------------------------------------------+
| Projects                                                     |
| [Search projects      ] [Language v] [Projects per page v]   |
+--------------------------------------------------------------+
| +-------------------+ +-------------------+ +---------------+|
| | owner/repo        | | owner/repo        | | ...           ||
| | Description...    | | Description...    | |               ||
| | C#  *1.2k  GitHub | | Go   *300  GitHub | |               ||
| +-------------------+ +-------------------+ +---------------+|
| Showing 12 of 48              [< Prev] 1 2 3 [Next >]        |
+--------------------------------------------------------------+
```

- The cards are the project cards from home, with a level-2 heading. Their text block has a fixed size (name up to two lines, description up to three), so every card and its placeholder are the same height.
- Page, page size, search text and language are in the address (`?page=2&pageSize=24&q=runtime&language=C%23`), so a link or a reload shows the same results; defaults are left out, so a plain link stays `/projects`, but once a page or filter is named the page size stays in, so the link (or Back) shows the same projects whatever size the visitor remembers. A value the list cannot use falls back to its default, and a page past the last one shows the last page.
- Pagination is a labelled `nav`: Previous, Next, the first and last page and the pages around the current one, which has `aria-current`. A page link first scrolls up smoothly (at once with reduced motion), then shows the other page, and moves the focus to the heading.
- The visitor chooses 12, 24 or 48 projects per page (default 12); the choice is remembered in the browser for the next visit.
- The search waits until the visitor stops typing (300 ms), one request per pause, because anonymous visitors share the API's rate limit (#260). The language filter offers a fixed list of GitHub languages (`projects.settings.ts`): the API matches the exact name and has no list of the languages in use. A change of search, language or page size returns to page 1, and the new count is announced in a live region.
- Opening the page shows the spinner when its code or data takes longer than 0.5 s, while the previous page fades out; once the page is there, the spinner fades out and, after a short pause, the page fades in. The first load shows as many placeholder cards as the page holds, under one shared shimmer, with invisible room for the count and the page links so the page keeps its height. Later changes keep the current cards, dimmed to 85% under the same shimmer and marked `aria-busy`, until the next ones arrive. On another page (dimmed from the click, while the page scrolls up), the current cards then fade out in 150 ms and the new ones fade in from nothing in 200 ms; after a search or filter change, the new cards start at the dimmed level and rise to full brightness in 200 ms, while the shimmer fades out over them where it stopped. With reduced motion there is no shimmer or fade; the cards still dim while they load.
- No results: "There are no active projects yet." With a search or language: "No projects match your search." with "Clear filters", which moves the focus to the search field. A failed request: "The projects could not be loaded." with "Try again".

## Project detail — `/projects/:id`

**Purpose**: give enough information to decide to support a project.
**Data**: `GET /api/v1/project/{id}` (anonymous).

```text
+--------------------------------------------------------------+
| Projects > owner/repo                                        |
| owner/repo                         [View on GitHub]          |
| Description                                                  |
| C#   *1.2k stars   Open issues 34   License MIT              |
+--------------------------------------------------------------+
| Needs help with: (Planned)                                   |
| Pledge hours  [disabled until donation API exists]           |
+--------------------------------------------------------------+
```

- The owner sees an **Unpublish** action (`DELETE /api/v1/project/{id}`), with a confirmation dialog. A non-owner never sees it; a 403 from the API is still handled.
- Set the document title and a description meta tag per project, so shared links look good.

## Publish a project — `/projects/new`

**Purpose**: Journey 2 (maintainer registers a project).
**Data**: list the user's repositories with `GET /api/v1/User/repositories`; submit with `POST /api/v1/project`.

- Step 1: choose one of the user's public repositories, or paste a GitHub URL.
- Step 2: confirm the metadata fetched from GitHub, then publish.
- Handle: 400 (private or archived repository: explain why), 409 (already registered: link to the existing project).
- Check the OpenAPI snapshot for the exact request shape before building.

## Profile — `/profile`

**Purpose**: show who the user is and what they have on the platform.
**Data**: `GET /api/v1/User`.

```text
+--------------------------------------------------------------+
| (avatar)  Name                                               |
|           @login                                             |
| Bio / Location / ...                                         |
| My projects  (Planned: my donations)                         |
+--------------------------------------------------------------+
```

- Anonymous visitors see a sign-in prompt (`not-logged-in-message`), not an error.

## Admin home — `/admin`

**Purpose**: entry point for the platform operator (Robin).
**Access**: `admin` role.

- Current content: a landing page with links to the donor organization screens.
- Planned: a review queue for projects awaiting approval (Journey 4). Not buildable until the approval endpoints exist.

## Donor organizations — `/admin/donor-organizations`, `/new`, `/:id/edit`

**Purpose**: manage donor organizations.
**Data**: `GET/POST /api/v1/donororganization`, `GET/PUT/DELETE /api/v1/donororganization/{id}`.

```text
+--------------------------------------------------------------+
| Donor organizations                      [+ Add organization]|
+--------------------------------------------------------------+
| Name           | Industry | Hours | Actions                  |
| Acme BV        | Software |  120  | Edit   Delete            |
+--------------------------------------------------------------+
```

- Table with paging, an accessible row action menu, and a confirmation dialog before delete (204 on success).
- Form: inline field validation messages; map API 400 `ProblemDetails` to field errors, and 409 to a "name already exists" message on the name field.
- 404 on edit shows a not-found state.

## Admin sign-in (passkey)

**Purpose**: sign in as admin, or claim the admin role on first use.
**Data**: the four admin endpoints of the BFF (`/bff/admin/registration/options`, `/bff/admin/registration`, `/bff/admin/authentication/options`, `/bff/admin/authentication`). The typed module is `src/features/admin/passkey.ts` (`signInAdmin`, `registerAdminPasskey`); the endpoints, the cookie-free ceremony and the replay protection are in the [authentication flow](../authentication/authentication_flow_design.md#admin-passkey-registration-and-sign-in-through-the-bff).

- The module uses the WebAuthn JSON API (`PublicKeyCredential.parseCreationOptionsFromJSON`, `parseRequestOptionsFromJSON` and `credential.toJSON()`), so no base64url conversion code is needed. It shows a result per status: signed in, refused (no reason is given), cancelled (the user dismissed the prompt), unsupported browser, error.
- Requests use `credentials: "same-origin"` (the default) so the opaque session cookie is sent; state-changing requests also send `X-Requested-With`.
- Registration needs the bootstrap secret; never store it, never log it.
- See [ADR-011](../reference/adr/0011-webauthn-admin-authentication.md) for the ceremony and its accepted risks. The Relying Party domain is configured as the front-end origin, so its production origin must be configured on the backend.

## Error and not-found pages

Both replace only the page, inside the app shell, and show a decorative pixel picture that looks like an old television (a "404" with a ghost, a torn "OOPS" with a robot). Never show stack traces or raw API messages.

- **Not found** (an unknown address): links to the home page and the project list. The BFF still answers with status 200, because it serves the app for every page address.
- **Something went wrong** (a page that crashes or cannot load): a button that reloads the page and a link home. When the shell itself crashes, the same message shows without the header and footer.
- A failed API request is not an error page: the page itself says what could not be loaded.

---

## Planned pages (do not build yet)

| Page | Needs backend | Journey |
| --- | --- | --- |
| Pledge hours to a project | Donation endpoints | Journey 1 |
| Contributor dashboard and time logging | Contributor and transaction endpoints | Journey 3 |
| Admin project review queue | Project approval endpoints | Journey 4 |
| Organization impact report | Report endpoint | Journey 5 |

Specify each of these here, in the same format, when its API lands.

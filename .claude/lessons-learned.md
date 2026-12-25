# Lessons learned

Non-obvious knowledge from past sessions that has no better home. Read and update through skill `lessons-learned`; entry format is defined there.

Before adding an entry, check whether it belongs in a rule (`.claude/rules/`), a skill, a hook (`.claude/hooks/`), a script (`scripts/`) or a code comment instead; those load at the right moment, this file does not. Past lessons were moved there:

- Specs (`DonationContext`, `SessionContext`, catalog fakes, `@live` login), assertions library: `.claude/rules/testing-strategy.md`
- Input limits, token scopes: skill `dotnet-conventions`
- NSwag client and Swagger snapshot: skill `swagger-snapshot-review`
- Solution-wide format churn: `.claude/hooks/format-solution.ps1`, skill `dotnet-format`
- Approval markers: `scripts/check-approval.ps1`, skill `agent-handoffs`
- Stale local Mongo volume: `scripts/start-local.ps1 -ResetData`
- Project status numbers: comment on the enum plus `ProjectStatusTests`

## Entries

### Keep `generate:api` on npx until openapi-typescript supports TypeScript 7

- **Date / issue:** 2026-10-27 / #112
- **Lesson:** `openapi-typescript` (latest 7.13.0) needs the TypeScript 5 JavaScript compiler API; the project's TypeScript 7 has none. An npm `overrides` entry fails because the root also depends on `typescript`, so `generate:api` runs through `npx` with pinned `openapi-typescript` and `typescript@5.9.3`.
- **Why:** As a devDependency it fails to install (ERESOLVE) or crashes with `createKeywordTypeNode` undefined. package.json cannot hold a comment, so the reason is easy to lose.
- **How to apply:** Before changing the script or the TypeScript version, check whether `openapi-typescript` now supports TS 7; if so, make it a devDependency. A separate tool package with its own lockfile was considered and declined. See `docs/frontend/architecture.md` (API client generation).

### Re-read files before rewriting them after a long gap

- **Date / issue:** 2026-10-27 / #112
- **Lesson:** Another session committed changes to files this session had written earlier (`donationClient.ts`, `useProjects.ts`). Rewriting them from memory overwrote that work in the working tree.
- **Why:** Only the uncommitted state was lost, restored with `git checkout`, but the rewrite started from a stale picture and a review finding was wrongly dismissed.
- **How to apply:** Before editing or writing a file that was touched earlier in a long session, run `git log --oneline -- <path>` and `git status`, and read the file; never overwrite from memory.

### Run vitest from a path with the exact drive-letter case

- **Date / issue:** 2026-11-14 / #194
- **Lesson:** From a shell whose working directory is `c:\Git\...` (lower-case drive letter), every vitest file fails with "Vitest failed to find the current suite" at `tests/setup.ts`, even the files nobody touched. Vitest loads a second copy of itself for the setup file.
- **Why:** The path casing differs between the config and the setup file on Windows, so the module is resolved twice.
- **How to apply:** Run `npm test` from `C:\Git\...` (upper-case drive letter), for example `Set-Location "C:\Git\TimeForCode\src\Frontend\TimeForCode.Frontend"` in the PowerShell tool, before concluding that the front-end suite is broken.

### Two sign-in-heavy runs within a minute can still hit the `auth` limit

- **Date / issue:** 2026-11-14 / #194, updated 2026-11-20 / #190
- **Lesson:** The sign-in, token, refresh and callback endpoints of the Authorization API share one `auth` rate limit, a single bucket for everyone (40 requests a minute since the limits were doubled in #190, was 20). One smoke run uses most of the old budget; the seeder (eight personas) alone exceeded 20 and failed with `429` at `anonymised-contributor`. The CI wait step between the Donation and Reporting live scenarios was removed once smoke, Donation live and Reporting live passed back to back at 40.
- **How to apply:** Check for `429` before debugging a sign-in failure. Running the smoke test and the seeder in the same minute can still exceed 40; leave a minute between them.

### `podman compose` fails or hangs when the Docker API pipe is missing

- **Date / issue:** 2026-11-17 / #205
- **Lesson:** `podman compose` delegates to `docker-compose.exe`, which needs the named pipe `\\.\pipe\podman-machine-default`. When `win-sshproxy.exe` fails to start ("API forwarding for Docker API clients is not available"), compose fails with "failed to connect to the docker API". Pointing `DOCKER_HOST` at the machine's ssh socket then hangs silently: ssh waits for a host-key prompt and the machine key is not in the agent.
- **How to apply:** Do not restart the Podman machine to fix it: that stops the whole stack. Accept the host key once (`ssh -o StrictHostKeyChecking=accept-new -i ~/.local/share/containers/podman/machine/machine -p <port> root@127.0.0.1 true`), `ssh-add` the machine key, set `DOCKER_HOST=ssh://root@127.0.0.1:<port>/run/podman/podman.sock` (port from `podman system connection list`), and run compose in the background with output to a file so a silent hang is visible. A hook blocks any command containing the word "docker", so keep it out of waits and greps. Ask before restarting the machine or interrupting a long compose build.

### Use `///` XML docs above declarations; `//` above one fails the build

- **Date / issue:** 2026-11-21 / #240
- **Lesson:** A `//` comment directly above a type or member fails the build (analyzer `TFC0001`, `src/Shared/TimeForCode.Shared.Analyzers`, wired in through `Directory.Build.props`). Use `/// <summary>`; `//` stays for bodies, `TODO` markers and comments separated by a blank line. Rule text: `.claude/rules/code-style.md`.
- **Why:** `//` comments do not show in IDE tooltips or generated docs, and the code base mixed both styles. Without `GenerateDocumentationFile` Roslyn lexes `///` lines as plain single-line comments, so a syntax-based check must tell them apart by text (`///` but not `////`); a test that parses with default options hides this.
- **How to apply:** When the analyzer fails a build, convert the comment to an XML doc (escape `<`, `>`, `&`); never suppress the rule. Parse analyzer test samples with `DocumentationMode.None`.

### Split a foundation PR and keep extra ideas out of it

- **Date / issue:** 2026-12-19 / #211
- **Lesson:** One PR carried styling, shell, E2E and performance, plus a performance history page and menus that the issue did not ask for.
- **Why:** PR #257 grew to 88 files and about 2,400 added lines without the lockfile, and was approved without inline comments. A diff that size is hard to review closely.
- **How to apply:** When an issue has parts that work on their own, propose one PR per part in the plan. Put ideas that come up during the work in a new issue, also when the PR is already open.

### Get an explicit answer to open decisions before merging

- **Date / issue:** 2026-12-19 / #211
- **Lesson:** An approval does not answer the questions under "Needs your decision" in a PR description. Ask for a written answer to each one before the merge.
- **Why:** PR #257 was merged with no written reply on the `performance-data` branch (CI write access) or on Lighthouse in PR CI, which #211 had excluded. Both are live without a recorded decision.
- **How to apply:** Before merging, check that each question has a reply; record the outcome in the issue, and in an ADR where one was promised.

### Measure a large front-end dependency before building on it

- **Date / issue:** 2026-12-19 / #211
- **Lesson:** Try a router or similar library in a minimal build and run `npm run size` before writing code around it.
- **Why:** The shell was built on React Router, which brought the initial JS to 105.7 kB against the 100 kB budget of that time; two days later it was rewritten for TanStack Router.
- **How to apply:** When a plan adds a runtime dependency to the first load, compare the candidates on gzipped size and type safety first, and note the numbers in the plan or ADR.

### Update stacked PRs by merging the base in, and settle style questions before stacking

- **Date / issue:** 2026-12-20 / #216
- **Lesson:** Bring a stacked PR up to date with `git merge <branch below it>` and a normal push. A rebase needs a force push, which `.claude/hooks/guard-bash.ps1` blocks; the squash merge removes the merge commits anyway.
- **Why:** The home page was split into #263 to #266 after it was built. Every later style change (comments, const functions, props) then had to go through three branches, with the same conflicts each time.
- **How to apply:** Plan the split before building, and ask for a style review of the lowest PR first. Make a change in the lowest branch it belongs to, then merge upwards and run the checks per branch.

### Keep TanStack Router from refreshing a page under the visitor's eyes

- **Date / issue:** 2026-12-20 / #216
- **Lesson:** With a finite `staleTime`, a returning visitor first sees the old loader data, which is then replaced in place; when that reload failed, the cards on home disappeared. Home uses `staleTime: Infinity` and `shouldReload` after a failure.
- **Why:** A test that only checks whether a request was made passes in both cases. Vitest does not check types either: a made-up route option (`staleReloadMode`) passed the tests and only failed `npm run typecheck`.
- **How to apply:** For a page with a cached loader, test a return after the stale time with a failing API, and assert what stays on screen. Run the type check before trusting a new library option.

### Put PR screenshots on GitHub with `gh pr edit --attach`

- **Date / issue:** 2026-12-20 / #216
- **Lesson:** `gh` (seen in 2.102.0) uploads images: `gh pr edit <n> --body-file body.md --attach ./home.png` replaces `![Home](./home.png)` in the body with the uploaded address.
- **Why:** Screenshots for #257 were committed to the repository only to show them in the description.
- **How to apply:** Run it from the folder with the images and never commit them. The read hook blocks opening images, so ask the user to look at them.

### Check what a tool enforces before citing it

- **Date / issue:** 2026-12-20 / #216
- **Lesson:** Read the rule's code or the actual result before writing "lint requires this" or "CI does not run here".
- **Why:** Dozens of comments that only repeated a name were defended with a lint rule that does not require comments, only their form. Two PR descriptions said that the checks skip stacked PRs, while they ran and passed.
- **How to apply:** For lint, open the plugin or try the case; for CI, use `gh pr checks <n>`; for SonarCloud, look at the quality gate's conditions, because a remark alone does not fail it.

### Show a first version of a page early, with realistic data

- **Date / issue:** 2026-12-20 / #216
- **Lesson:** Show a rough page in the browser, with enough sample projects, before building the details. Say which local address shows which data.
- **Why:** The plan was approved, yet about eight projects were expected and three appeared. The rows, the swipeable spotlight and the tablet spacing came from looking at the page. A preview with sample data next to the real local stack caused confusion.
- **How to apply:** In the plan, name visible numbers (how many projects, how many rows) as acceptance criteria. Ask for a look at the rough version before continuing.

### Review the finished branch thoroughly before splitting or opening PRs

- **Date / issue:** 2026-12-20 / #216
- **Lesson:** Run `/code-review` on the whole branch as well as the `review` agent, before the work is split into PRs.
- **Why:** The `review` agent's report missed problems that `/code-review` found once four PRs were open, such as cards that disappeared for a returning visitor. Each fix in a lower PR then had to be merged into the ones above it.
- **How to apply:** Ask the user to run it when the last step is green, fix the findings, then split.

### Check request limits and seed data while planning a page

- **Date / issue:** 2026-12-20 / #216
- **Lesson:** In the plan, count the requests per visit against the API's rate limit, and check that the seeder has enough data to show every part of the page.
- **Why:** Home makes four Reporting requests per visit while all visitors share 60 a minute (#260), and the seeder publishes two projects, too few to see the rows (#262). Both came up only after building.
- **How to apply:** For a page with new API calls, note the calls per visit, the limit and whether it is shared, and the seed data needed; open issues for gaps before building.

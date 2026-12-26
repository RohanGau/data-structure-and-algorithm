# 0005. The playground can build from a Learning release

- Status: accepted
- Date: 2026-12-25

## Context

`rohan-fullstack-lab` now holds learning content in its Learning API: titles, groups, order, progress, problem statements and notes, edited in its admin panel and published as numbered, unchangeable releases ([rohan-fullstack-lab ADR-0005](https://github.com/RohanGau/rohan-fullstack-lab/blob/main/docs/adr/0005-learning-content-lives-in-the-api-code-stays-in-git.md)). Code, tests and visualizers stay here, because CI type-checks and tests them here. The playground (`playground/`) has to read the content from a release without losing what `docs/TRACKER.md` and the `.md` files give today.

Drivers: no change for a reader; no API call from the browser (the API can sleep when idle and sends `no-store`); no Web Vitals regression ([ADR-0003](0003-web-vitals-budgets.md)); the shell stays byte-identical across JS and DSA ([ADR-0004](0004-shared-playground-shell.md)).

## Options

1. **Fetch the API from the browser.** Edits go live at once, but cold starts and `no-store` would push LCP past the budget.
2. **Commit the release JSON here.** Reviewable, but every publish becomes a commit and a merge.
3. **Fetch the release in CI, build from it (chosen).** Changes go live after one CI run.

## Decision

Option 3.

- The `learning-release` CI job runs `scripts/fetch-learning-release.mjs` on a push or rebuild of `develop` or `main` when the GitHub Environment has the variable `LEARNING_USE_RELEASE` set to `true` (the API is `LEARNING_API_URL`). It downloads the track's current release (retrying network errors, timeouts and 408/429/5xx while the API wakes), checks its SHA-256 against the ETag and uploads it as an artifact. `verify`, `vitals` and `deploy` download that one file and set `LEARNING_RELEASE_FILE`, so the deployed build is the one that was tested and measured. Pull requests and other environments build from `docs/`. The switch is its own variable because the code report (below) has to run before release 1 exists: imported items can be reviewed only with a passing report.
- The shell's `trackerPlugin` (`shell/vite.ts`, `shell/learning.ts`) reads the release: `virtual:tracker` takes title, group, order and status from it (progress `done` is `solved`, `in_progress` is `wip`); `virtual:learning-docs` serves each item's sections as `<unit>/approach.md` and its problem statement as `<unit>/problem.md`, each a lazy chunk. The adapter uses them instead of the `.md` files.
- An item's key is its unit folder relative to `problems/`.
- After a release or rollback the API starts `ci.yml` with `workflow_dispatch` (input `learning`, the reason): on `main` from the production API, on `develop` from the stage API. The token needs only Actions read and write, so a leaked one cannot push code.
- `docs/TRACKER.md` keeps its status rows: `scripts/gate.mjs` reads them to decide which tests block. They are not removed in rohan-fullstack-lab build step 7, and `gate.mjs check` fails when there are none.
- Notes are rendered by `shell/markdown.ts`, which shows raw HTML as text and drops script links: Operators edit notes in the admin panel, and the CSP is only the second layer.
- The `learning-code-report` job (push or rebuild of `develop` or `main`, when the environment has `LEARNING_API_URL`) runs `scripts/learning-code-report.mjs`: it lists unit folders, runs their tests with the Vitest JSON reporter and posts `{key, testsPassing}` per unit, signed in with a GitHub OIDC token (no stored secret). The API lets an Operator mark an item done only when its tests pass.

## Evidence

- Parity, release built by the importer from today's files against the file build: all 22 units match on group, order, title, status and main file; all 22 notes match (one folder joins two files) and all 9 problem statements match.
- Entry chunk, files vs release: 337.90 kB (105.50 kB gzip) in both.
- `scripts/learning-scripts.test.mjs` (6 tests, run by `pnpm test`): checksum, track and https checks, retries, unit discovery, per-unit pass rule, and the gate failing on a tracker with no rows. `shell/markdown.test.ts`: raw HTML shown as text, script links dropped. A dry run on this repo found 22 units, none missing from or unknown to the release.

## Consequences

- An edit in the admin panel goes live after one CI run, not at once.
- Until the `.md` files are removed (rohan-fullstack-lab build step 7), `docs/TRACKER.md` and the notes stay the source for local `pnpm play` and for environments without `LEARNING_USE_RELEASE`. The tracker's status rows stay after step 7 as the gate's source.
- The gate requires an approach note for every `solved` folder, so step 7 must keep the `*approach.md` files or drop that rule first.
- Items the importer creates or changes are flagged for review; until an Operator clears the flag, a release shows `done` as in progress.
- Group names come from group keys, as before; a group renamed in the admin panel is not shown.
- Draft items are not in a release, so their code shows under its folder name with no status.
- An edited problem statement can differ from the leading comment in the Code tab.
- Reverse: unset `LEARNING_USE_RELEASE` in the Environment and redeploy.

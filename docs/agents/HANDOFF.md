# Handoff

_Last updated: 2026-12-25, playground can build from a Learning release._

## Now

- 2026-12-25, plan-review fixes (same branch): CI has a `learning-release` job that fetches the release once (retries network errors, timeouts and 408/429/5xx) and hands the same file to `verify`, `vitals` and `deploy`; the API rebuilds with `workflow_dispatch` (input `learning`) instead of `repository_dispatch`, so its token needs only Actions write. Builds switch to releases with their own variable `LEARNING_USE_RELEASE`, so the code report (also run on rebuilds now) can flow and items can be reviewed before release 1. `gate.mjs check` fails when `docs/TRACKER.md` has no status rows (the rows stay in git after the switch-over: they decide which tests block). The shell renders notes through `shell/markdown.ts`, which shows raw HTML as text and drops script links. `pnpm consistency` passes.
- 2026-12-25 (branch `feat/learning-release-loader`): the playground can build from a Learning release ([ADR-0005](../adr/0005-playground-builds-from-a-learning-release.md)). Shell: `learning.ts` (parse, tracker, docs), `trackerPlugin` serves `virtual:tracker` and `virtual:learning-docs` from `LEARNING_RELEASE_FILE`; Overview shows the release problem statement. CI: `deploy` fetches the release when `LEARNING_API_URL` is set and runs on the API's rebuild; new `learning-code-report` job posts per-unit test status with a GitHub OIDC token. Parity with the files: 22/22 units, notes and 9 problems match; entry chunk unchanged (105.50 kB gzip). Shell copied to JS.
- 2026-12-23: `pnpm` 12.30.1. Settings moved to `pnpm-workspace.yaml` (pnpm 12 ignores the `pnpm` field in `package.json`): `dompurify` override, blocked build scripts, `pmOnFail: ignore` to keep the lockfile one document for GitHub. Lockfile unchanged. LAB is on it too and the CONVENTIONS table is updated, so `pnpm consistency` passes.
- 2026-12-23: `vitals` in CI audits the playground and changed visualizers only; `vitals-weekly.yml` audits all (ADR-0003 amendment). The weekly schedule starts once it is on `main`.
- 2026-12-22: `lighthouserc.cjs` aggregates with `median`, not `median-run`; one slow run no longer fails `vitals` (JS main page measured TBT 276, 6, 1 ms and was judged on 276).
- 2026-12-22 (uncommitted): the `any` and import-extension rules now read the TypeScript syntax tree, so strings and comments no longer trigger them (revisit at TypeScript 7). `ci.yml` pnpm action label corrected. TypeScript 7 PR on hold.
- Guardrails phase 1 (2026-12-22, on `develop`): `pnpm check` now fails, in `problems/`, a relative import without `.js`/`.ts`, `any` in `.ts`, and (in `gate.mjs`, solved only) a `.test.ts` without its `.test.js` twin or the reverse. `ci.yml` has a non-blocking `consistency` job. Shared `check-agents.mjs` ignores links inside inline code.
- Brand icons (2026-12-21): `playground/public/` serves the same favicon set as rohangautam.dev and `/lab/` (copied from `frontend-architecture-lab/shared/brand/`, ADR-0009 there); linked in `playground/index.html` instead of the old inline placeholder. Do not edit them here; `pnpm consistency` in LAB checks the bytes.
- Shared playground shell ([ADR-0004](../adr/0004-shared-playground-shell.md)): `playground/src/shell/` is the reference, copied byte-identical to `js-fundamentals/playground/shell/`. Unit-first sidebar (Units/Files toggle, TRACKER badges), sections Overview, Code, Run, Tests, Approach, Visualizer, URL `#/<unit-id>/<section>`, lazy Monaco, mobile drawer. `App.tsx` is a thin adapter. Runner wraps code in `'use strict'` (IIFE lost module strict mode). 628/628 tests pass in the harness.
- WS7: TRACKER has a shared Decisions index (sibling ADR links); AGENTS.md follows the shared skeleton (the never-write-solutions rule moved to Non-negotiable rules); `check-agents.mjs` is identical to the other repos (repo-specific part in `check-agents.local.mjs`). `start-problem` is DSA's `start-topic` equivalent (CONVENTIONS). Cross-repo check: `pnpm consistency` in `frontend-architecture-lab`.
- WS5: added 11 approach notes (every folder now has one) and 10 visualizers (two-sum, valid-parentheses, daily-temperatures, group-anagrams, longest-unique-substring, binary-search, search-rotated, max-depth, level-order, validate-bst). `pnpm check` now fails a `solved` row without a `*approach.md` ([gate.mjs](../../scripts/gate.mjs)). GLOSSARY extended.
- The 9 folders added by an assistant (stack, hash-map, sliding-window, binary-search, trees) carry the TRACKER note `assistant draft: owner to rewrite` and a banner in their approach note. The owner rewrites them and removes both.
- WS1 alignment: added [docs/CONVENTIONS.md](../CONVENTIONS.md) (shared with the other two repos); `.gitignore`/`.prettierignore` use the shared base (`.env*` now ignored). No dependency changes: this repo is the version reference.
- Tooling and solved/wip gates in place ([ADR-0001](../adr/0001-tooling-and-solved-wip-gates.md)). TRACKER: 22 solved, 0 wip.
- Live at https://rohangautam.dev/dsa/ and stage ([ADR-0002](../adr/0002-deploy-playground-at-dsa-path.md)).
- New: `pnpm vitals` and CI job `vitals` (Lighthouse mobile, median of 3, blocking budgets); `deploy` needs it ([ADR-0003](../adr/0003-web-vitals-budgets.md)).
- Fixed: playground CLS 0.47 → 0 (fixed-height header); meta description and icon on the playground and, at build time, on every visualizer.
- Playground: TBT 0 ms, CLS 0, performance 0.99, LCP about 1980 ms (the Overview text). Strict budgets now, like the visualizers.
- Shared shadcn/ui library (docs/CONVENTIONS.md, "UI library"): UI files are copied in and kept byte-identical; `pnpm consistency` in frontend-architecture-lab checks them. Add a component in one repo, then copy it to the other two.

## Next

0. Owner: rewrite the 9 assistant-draft notes and re-derive those solutions; then clear the TRACKER notes.
1. Preload the first unit's main file to bring playground LCP back near 1 s (ADR-0004 follow-up).
2. Add tests to the three palindrome folders without them; fix type errors in `reverse/pointer`, `reverse/reverse-k-node`, `palindrome/second-half`.

## Waiting on the user

- Learning switch-over, once the API is deployed and the import applied: set `LEARNING_API_URL` in the stage and production GitHub Environments so pushes report test status; run CI by hand (Actions, CI, Run workflow) or push to send a first report; review the imported items in the admin panel; publish release 1; then set `LEARNING_USE_RELEASE` to `true` and run CI by hand. Optional `LEARNING_OIDC_AUDIENCE` if the API uses a non-default audience. Without `LEARNING_API_URL` CI skips the code report; without `LEARNING_USE_RELEASE` it builds from `docs/`.
- Review and merge `feat/learning-release-loader` (with the sibling branches in `js-fundamentals`, `frontend-architecture-lab` and `rohan-fullstack-lab`; `pnpm consistency` passes with all four).
- Merge order: the three `feat/learning-release-loader` branches together. Until the sibling checkouts in `~/work` have them, local `pnpm check` (so pre-push) fails on the new sibling ADR links; CI is unaffected.
- Optional: make `vitals` a required status check on `main` (deploy already waits for it).

## Assumptions made

- A multi-note folder shows one Approach tab with the notes joined (release mode).
- Group renames in the admin panel are not shown: the sidebar uses group keys.
- Draft items are not in a release, so their code shows under the folder name with no status.
- An admin edit to a problem statement can diverge from the leading comment in the Code tab.
- The fetch and code-report scripts are tested with `node:test` (`pnpm test` runs them first), because the gate's Vitest run covers only the playground and solved folders.
- `vitals` is a separate CI job, not a step in `verify`, so the 10-minute `verify` limit and pre-push time stay unchanged.
- Visualizer descriptions are generated from each page title at build time; the HTML sources are not edited.
- The mobile sidebar is a custom drawer, not a Radix sheet, so no new shared UI dependency.

## Suggested commit

`feat(playground): build from a Learning release when CI has one`

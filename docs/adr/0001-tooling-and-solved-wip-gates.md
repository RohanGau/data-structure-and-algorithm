# 0001. Tooling and solved/wip quality gates

- Status: accepted
- Date: 2026-12-15

## Context

The repo had no formatter, hooks, CI or agent docs. It is a practice repo: at any time some problems are unfinished on purpose. On 2026-12-15, `vitest run` gave 357 passed, 66 failed (4 files, all unfinished problems) and `tsc --noEmit` gave 12 errors in 6 folders. A gate that runs everything would block every commit; no gate lets finished work regress silently.

Drivers: never block practice; protect finished solutions; one gate locally and in CI; match `frontend-architecture-lab` (ADR-0003 there) so the user knows one setup.

## Options

1. **Gate everything.** Simple, but blocks until every problem is done; leads to `--no-verify` habits.
2. **Skip or `.todo` unfinished tests.** Edits the user's practice files and hides real failures.
3. **Status in TRACKER (chosen).** `docs/TRACKER.md` marks each problem folder `solved` or `wip`. `scripts/gate.mjs` typechecks and tests the playground plus solved folders as blocking, and runs wip tests as a report. Unlisted folders count as wip with a warning.

## Decision

Option 3, plus the lab's toolchain: pnpm 10.14 (migrated from npm with `pnpm import`, same versions), Node 24 (`.nvmrc`), Prettier with the lab `.prettierrc`, husky + lint-staged, conventional commit messages, GitHub Actions `verify`. Branches `develop` (working) and `main` (PR + green `verify`). No GitLab CI and no deploy for now (user's choice).

## Consequences

- A problem enters the gate only when the user flips it to `solved`; regressions after that block the push.
- The TRACKER is the single list of problems, readable by humans and the gate.
- `vite build` is not gated: the playground needs the dev-only `/__fs` API and has no build entry. Revisit when it is deployed at `rohangautam.dev/dsa/`.
- Risk: a folder left `wip` forever is never protected. `pnpm check` lists the wip count on every run.

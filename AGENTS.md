# AGENTS.md

Instructions for any coding agent (Copilot, Claude Code, Codex, Cursor, Gemini) working in this repo. This file is the single source of truth; `CLAUDE.md` only imports it. Humans start at [README.md](README.md).

## What this repo is

Rohan's data structures and algorithms practice: each problem is solved in JS and TS, with Vitest tests, an approach note and often an HTML visualizer. A React + Monaco playground (`pnpm play`) edits and runs the same files in the browser. The goal is **learning**, so the user writes the solutions.

- Problem list and status: [docs/TRACKER.md](docs/TRACKER.md).
- Ecosystem: one of four repos in `~/work`: [rohan-fullstack-lab](https://github.com/RohanGau/rohan-fullstack-lab) (production), [js-fundamentals](https://github.com/RohanGau/js-fundamentals) (pure JS, `rohangautam.dev/js/`), [data-structure-and-algorithm](https://github.com/RohanGau/data-structure-and-algorithm) (DSA, `rohangautam.dev/dsa/`), [frontend-architecture-lab](https://github.com/RohanGau/frontend-architecture-lab) (labs, `rohangautam.dev/lab/`). This repo is the DSA practice repo. Shared ADR index: [docs/TRACKER.md](docs/TRACKER.md#decisions-shared-index).

## Session protocol (do this every time)

**Start:** read, in order: [docs/agents/HANDOFF.md](docs/agents/HANDOFF.md), [docs/agents/PREFERENCES.md](docs/agents/PREFERENCES.md), [docs/TRACKER.md](docs/TRACKER.md).

**End:** run the `save-context` skill. If your harness has no skills, follow [.agents/skills/save-context/SKILL.md](.agents/skills/save-context/SKILL.md) by hand.

## Decide, don't ask

Default to acting. If something is ambiguous, check PREFERENCES and the ADRs; if still open, pick the smallest reversible option, note it under **Assumptions** in HANDOFF, and continue. Ask only for destructive actions, secrets or money. Record every answer in PREFERENCES.

## Layout

```
problems/<topic>/<problem>/   # one folder per problem (or per approach): .js .ts .test.js .test.ts approach.md visualizer.html
playground/                   # React app; src/shell/ is the UI shared with js-fundamentals (ADR-0004), App.tsx is the adapter; dev: fsPlugin.js serves /__fs/*, build: static, edits in localStorage
docs/TRACKER.md               # one row per problem folder with status solved | wip
docs/agents/                  # memory: HANDOFF, PREFERENCES, GLOSSARY
docs/adr/                     # decisions about tooling
scripts/gate.mjs              # status-aware check, typecheck and test
wrangler.toml                 # Workers dsa / dsa-stage serving dist/ at /dsa/ (ADR-0002)
```

## Commands

```bash
pnpm install
pnpm play            # playground at http://localhost:5173/playground/
pnpm test:watch      # vitest, everything, on save
pnpm test            # gate: playground + solved must pass, wip is a report
pnpm typecheck       # gate: playground + solved only
pnpm test:all        # every test, no gate
pnpm typecheck:all   # every file, no gate
pnpm check           # prettier --check + tracker check + agent docs check
pnpm build           # static playground + visualizers into dist/
pnpm preview         # build, then serve dist at http://localhost:8788/dsa/ (wrangler dev)
pnpm verify          # check + typecheck + test + build (what pre-push and CI run)
pnpm vitals          # after build: Lighthouse Core Web Vitals budgets, playground + every visualizer (CI job)
```

## Quality gates

- Status lives in the TRACKER **Status** column. `solved` blocks hooks and CI; `wip` never blocks. A new folder not in the TRACKER counts as `wip` and `pnpm check` warns.
- Hooks: pre-commit = Prettier on staged files + tracker check; commit-msg = conventional commits; pre-push = `pnpm verify`.
- CI: GitHub Actions `verify` job on push to `develop`/`main` and on pull requests. No GitLab. Job `consistency` runs the cross-repo check ([docs/CONVENTIONS.md](docs/CONVENTIONS.md#consistency-check)); it is not required, but red means a shared change must be ported to the siblings.
- Enforced by `pnpm check`: in `problems/`, relative imports carry `.js`/`.ts` and `.ts` files have no `any` (`scripts/check-agents.local.mjs`); a `solved` folder has a `.test.js` for every `.test.ts` and the reverse (`scripts/gate.mjs`).
- Deploy ([ADR-0002](docs/adr/0002-deploy-playground-at-dsa-path.md)): job `deploy` after `verify`; `develop` → https://stage.rohangautam.dev/dsa/, `main` → https://rohangautam.dev/dsa/. Every problem is public, `wip` included.
- Web Vitals ([ADR-0003](docs/adr/0003-web-vitals-budgets.md)): CI job `vitals` runs `pnpm vitals` on the playground and changed visualizers; `deploy` needs it. `vitals-weekly.yml` audits every page. Run it after changing what the playground or a visualizer loads.
- Branches: work on `develop`; `main` only through a pull request with green `verify`.

## Non-negotiable rules

1. **Never write or fix a solution the user is working on unless asked.** Hints, test cases, approach notes and visualizers are fine.
2. Never skip or delete failing tests to make a gate green.

## Coding standards

- TypeScript `strict`, `noUncheckedIndexedAccess`, `erasableSyntaxOnly` (Node runs `.ts` directly). No `any`.
- Imports use the file extension (`./index.ts`, `./index.js`). Only relative imports and `vitest` work in the playground.
- Prettier (`.prettierrc`) is the only formatter. `*.html` visualizers are not formatted.
- Tests: Vitest; JS and TS test files cover the same cases.

## Skills in this repo

| Skill                                                  | Use when                                           |
| ------------------------------------------------------ | -------------------------------------------------- |
| [start-problem](.agents/skills/start-problem/SKILL.md) | Adding a problem or resuming a `wip` one           |
| [save-context](.agents/skills/save-context/SKILL.md)   | Ending a session or after marking a problem solved |

## Writing style

Short sentences, concrete nouns, numbers over adjectives. No marketing words. Relative links for files in this repo. No em-dashes; use a comma, colon or a new sentence.

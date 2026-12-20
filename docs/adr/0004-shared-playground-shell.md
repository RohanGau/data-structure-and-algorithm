# 0004. One playground shell for /js and /dsa

- Status: accepted
- Date: 2026-12-20

## Context

The two playgrounds shared the theme and `components/ui/*` but not the information architecture. `/js/` was topic-first with read-only code and tabs Problem, Approach, Code, Output, Tests. `/dsa/` was a file-first IDE: file tree, Monaco, console. Approach notes and problem statements never showed, there was no tracker status and no URL per problem. An architect opening either site should find the same things in the same places and order.

Drivers: one mental model across sites; deep links; the static site must run edited code under the production CSP; no Web Vitals regression (ADR-0003); low upkeep across two repos.

## Options

1. **Keep two UIs, align styles only.** Cheap, but the layout and order still differ.
2. **A shared npm package.** Real versioning, but a third repo to publish for two consumers.
3. **Copy-in shell, byte-identical, checked by `pnpm consistency` (chosen).** Same rule as `components/ui/*`.

## Decision

Option 3. `playground/src/shell/` here is the reference; `js-fundamentals/playground/shell/` is a copy.

- Unit-first: a unit is a folder with source files (a problem here, a topic in JS). The sidebar lists units by group, ordered and badged from `docs/TRACKER.md` (`virtual:tracker`); a Files toggle shows the raw tree.
- Sections, same order in both: Overview, Code, Run, Tests, Approach, Visualizer. URL `#/<unit-id>/<section>`.
- Code: Monaco, loaded only when the Code tab opens. Edits save to disk in dev and to `localStorage` on the static site.
- Run and Tests: esbuild-wasm bundles in the browser and runs in a module-free Web Worker (no `eval` on the page). Code is wrapped in `'use strict'`, because the IIFE output loses ES-module strict mode.
- Each repo writes one adapter (`App.tsx`, `api.ts`, `fsPlugin`) with its file listing, run entry and extras (JS: demo cases, live Vitest report).
- CSP: `'wasm-unsafe-eval'` and `worker-src 'self' blob:`; visualizer pages allow same-origin framing (`frame-ancestors 'self'`).
- The mobile sidebar is a small custom drawer, not a Radix sheet, so no new shared dependency.

## Evidence

Every test file run through the in-browser harness matches Vitest: 628/628 here, 226/226 in JS. Lighthouse as in ADR-0003, median of 3, 2026-12-20.

| Metric (playground) | /dsa before | after | /js before | after |
| ------------------- | ----------- | ----- | ---------- | ----- |
| Performance         | 0.95        | 0.99  | 1.00       | 1.00  |
| LCP (ms)            | 1067        | 1980  | 766        | 1670  |
| TBT (ms)            | 230         | 0     | 0          | 0     |
| CLS                 | 0           | 0     | 0          | 0     |

TBT dropped because Monaco no longer loads on first paint. LCP rose because the largest element is now the Overview text, which waits for the listing and one file read; it is inside the 2500 ms budget.

## Consequences

- The `/dsa/` playground now uses the strict budgets (ADR-0003 follow-up done).
- Change a shell file here, then copy the folder to JS; `pnpm consistency` in `frontend-architecture-lab` fails on drift.
- Follow-up: preload the first unit's main file to bring LCP back near 1 s.
- Reverse: restore the per-repo `App.tsx` from git; the shell folder is self-contained.

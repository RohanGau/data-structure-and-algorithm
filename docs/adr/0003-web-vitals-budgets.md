# 0003. Core Web Vitals budgets gate the /dsa deploy

- Status: accepted
- Date: 2026-12-15

## Context

The owner wants `/dsa/` to meet Core Web Vitals, like `frontend-architecture-lab` (its ADR-0007). A first measurement showed the playground failing: CLS 0.47 (the header wrapped when the file path and visualizer links arrived) and TBT 258 ms (Monaco parse). Visualizers passed but lacked a meta description and icon.

Drivers: regressions caught before deploy; new visualizers covered without config; numbers, not claims; CI time.

## Options

1. **Do nothing.** No signal until users feel it.
2. **Warn-only Lighthouse**, like `rohan-fullstack-lab/apps/web`. Warnings get ignored.
3. **Blocking Lighthouse CI budgets (chosen)**, plus Cloudflare Web Analytics for field data (both CSPs already allow the beacon).
4. **Lazy-load Monaco first, then gate strictly.** Right long-term fix, larger change to the playground; left as a follow-up.

## Decision

Option 3. `pnpm vitals` (`lighthouserc.cjs`, `@lhci/cli`) serves `dist/` with `wrangler dev` (production `_headers`), runs Lighthouse mobile 3 times per page and asserts the median. Pages: the playground and every visualizer found in `dist/problems/`.

- Visualizers: LCP ≤ 2500 ms, CLS ≤ 0.1, TBT ≤ 200 ms, performance ≥ 0.9, accessibility ≥ 0.95 (blocking). FCP, best practices, SEO and DOM size warn.
- Playground: same, except TBT ≤ 600 ms, because Monaco costs about 300 ms of main-thread parse on a slow phone, and the performance score (≥ 0.85) only warns: it follows that TBT and scored 0.84 on a GitHub runner while every metric passed (2026-12-15), so as a blocker it was flaky.
- CI job `vitals` runs beside `verify`; `deploy` needs both. Not in git hooks (about 4.5 minutes, needs Chrome).
- Fixes: fixed-height header (`playground/src/styles.css`); meta description and inline icon in `playground/index.html`; `withHead()` in `playground/fsPlugin.js` adds both to each visualizer at build time, so source files stay unchanged.

## Evidence

Local `wrangler dev`, Chrome 158, Lighthouse 13.8.0, mobile defaults, median of 3. Before = `fa42d63`, after = this change.

| Metric         | Playground before | after | Visualizers before | after      |
| -------------- | ----------------- | ----- | ------------------ | ---------- |
| Performance    | 0.74              | 0.95  | 1.00               | 1.00       |
| LCP (ms)       | 1073              | 1067  | 790 to 808         | 635 to 640 |
| TBT (ms)       | 258               | 230   | 0                  | 0          |
| CLS            | 0.469             | 0     | 0                  | 0          |
| Accessibility  | 0.96              | 0.96  | 1.00               | 1.00       |
| Best practices | 0.96              | 1.00  | 0.96               | 1.00       |
| SEO            | 0.90              | 1.00  | 0.82               | 0.91       |

The fixed header removed the only real Core Web Vitals failure (CLS). Visualizer LCP dropped about 160 ms because the URLs no longer go through the `.html` to clean-URL redirect. Playground TBT varies 211 to 375 ms between runs; it is Monaco, not our code.

## Consequences

- A new visualizer is measured on the next CI run.
- Follow-up: lazy-load Monaco and build models on demand, then return the playground to TBT ≤ 200 ms. Done in ADR-0004 (2026-12-20): TBT 0 ms, the playground now uses the strict budgets.
- Reverse: delete the `vitals` job and `lighthouserc.cjs`.

## Amendment, 2026-12-23: audit what changed

`vitals` took 4.5 to 9.5 minutes, most of it on visualizers that had not changed.

- CI audits the playground and the visualizers changed since `VITALS_BASE` ([lighthouserc.cjs](../../lighthouserc.cjs)). A change to the build or server config audits every page, as does a failed diff.
- [vitals-weekly.yml](../../.github/workflows/vitals-weekly.yml) audits every page each Monday and on demand.
- Budgets and the 3 runs per page are unchanged. `pnpm vitals` locally still audits every page.
- Trade-off: a regression from a tool upgrade that only affects an unchanged visualizer is found by the weekly run, not before deploy.

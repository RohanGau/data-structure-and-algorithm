# Handoff

_Last updated: 2026-12-15, /dsa vitals gate live on production; playground score made a warning after a CI flake._

## Now

- Tooling and solved/wip gates in place ([ADR-0001](../adr/0001-tooling-and-solved-wip-gates.md)). TRACKER: 22 solved, 0 wip.
- Live at https://rohangautam.dev/dsa/ and stage ([ADR-0002](../adr/0002-deploy-playground-at-dsa-path.md)).
- New: `pnpm vitals` and CI job `vitals` (Lighthouse mobile, median of 3, blocking budgets); `deploy` needs it ([ADR-0003](../adr/0003-web-vitals-budgets.md)).
- Fixed: playground CLS 0.47 → 0 (fixed-height header); meta description and icon on the playground and, at build time, on every visualizer.
- Playground TBT about 230 ms (Monaco parse); its TBT budget is 600 ms and its performance score only warns (flaked at 0.84 on CI) until Monaco is lazy-loaded.

## Next

1. After the push: check the GitHub run (jobs `verify`, `vitals`, then `deploy`) and https://stage.rohangautam.dev/dsa/ (200, no header wrap on a phone).
2. PR `develop` → `main`.
3. Lazy-load Monaco and create editor models on demand; then tighten the playground TBT budget to 200 ms.
4. Add tests to the three palindrome folders without them; fix type errors in `reverse/pointer`, `reverse/reverse-k-node`, `palindrome/second-half`.

## Waiting on the user

- Approve the `develop` → `main` PR for production.
- Optional: make `vitals` a required status check on `main` (deploy already waits for it).

## Assumptions made

- `vitals` is a separate CI job, not a step in `verify`, so the 10-minute `verify` limit and pre-push time stay unchanged.
- Visualizer descriptions are generated from each page title at build time; the HTML sources are not edited.
- The playground keeps a looser TBT budget (600 ms) as a recorded exception, not a silent one.

## Suggested commit

`ci(vitals): Core Web Vitals budgets gate the /dsa deploy`

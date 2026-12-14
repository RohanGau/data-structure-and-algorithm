# Handoff

_Last updated: 2026-12-15, stage live at /dsa/, production waits on the develop → main PR._

## Now

- Tooling and solved/wip gates in place ([ADR-0001](../adr/0001-tooling-and-solved-wip-gates.md)). TRACKER: 7 solved, 6 wip; 423 tests pass.
- Playground has a static mode and deploys to `/dsa/` ([ADR-0002](../adr/0002-deploy-playground-at-dsa-path.md)). Visualizer links in the header open the HTML visualizers.
- Verified locally: `pnpm verify` green; `pnpm preview` plus headless Chromium: load, Run tests, localStorage save across reload, and the visualizer tab all work, with 0 console or CSP errors. Dev mode (`pnpm play`) still saves to disk.
- Stage live: https://stage.rohangautam.dev/dsa/ (CI deploy green). Checked in Chromium: 36/36 tests run, visualizer tab opens, 0 console errors. CSPs allow the Cloudflare analytics beacon.
- Environments `stage` and `production` have both Cloudflare secrets.
- Pre-push now runs `pnpm verify` (includes the build).

## Next

1. PR `develop` → `main`; after merge check https://rohangautam.dev/dsa/ (200, Run tests, visualizer link).
2. Add tests to the three palindrome folders without them, then mark them solved.
3. Fix type errors in `reverse/pointer`, `reverse/reverse-k-node`, `palindrome/second-half`, then mark them solved.

## Waiting on the user

- Approve the `develop` → `main` PR for production.
- Optional: add `/dsa/*` to the routing table in `rohan-fullstack-lab` ADR-0002.

## Assumptions made

- Visualizers open in a new tab rather than in an iframe panel, so they keep their own CSP and full size.
- Monaco's chunk over 500 kB is accepted; no `chunkSizeWarningLimit` override.
- Production deploy uses the top-level `wrangler.toml` env (Worker `dsa`); stage uses `[env.stage]` (Worker `dsa-stage`).

## Suggested commit

`docs(agents): record stage /dsa live`

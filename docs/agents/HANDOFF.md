# Handoff

_Last updated: 2026-12-15, static playground and /dsa deploy ready, waiting on the Cloudflare token._

## Now

- Tooling and solved/wip gates in place ([ADR-0001](../adr/0001-tooling-and-solved-wip-gates.md)). TRACKER: 7 solved, 6 wip; 423 tests pass.
- Playground has a static mode and deploys to `/dsa/` ([ADR-0002](../adr/0002-deploy-playground-at-dsa-path.md)). Visualizer links in the header open the HTML visualizers.
- Verified locally: `pnpm verify` green; `pnpm preview` plus headless Chromium: load, Run tests, localStorage save across reload, and the visualizer tab all work, with 0 console or CSP errors. Dev mode (`pnpm play`) still saves to disk.
- GitHub Environments `stage` (develop only) and `production` (main only) exist with `CLOUDFLARE_ACCOUNT_ID`. `CLOUDFLARE_API_TOKEN` is missing.
- Pre-push now runs `pnpm verify` (includes the build).

## Next

1. After the token is set and `develop` is pushed: check https://stage.rohangautam.dev/dsa/ (200, the visualizer link opens, Run tests works).
2. PR `develop` → `main`; after merge check https://rohangautam.dev/dsa/.
3. Add tests to the three palindrome folders without them, then mark them solved.
4. Fix type errors in `reverse/pointer`, `reverse/reverse-k-node`, `palindrome/second-half`, then mark them solved.

## Waiting on the user

- Set the token in both Environments (same token as the lab): `pbpaste | tr -d '[:space:]' | gh secret set CLOUDFLARE_API_TOKEN --env stage -R RohanGau/data-structure-and-algorithm`, then the same with `--env production`.
- Optional: add `/dsa/*` to the routing table in `rohan-fullstack-lab` ADR-0002.

## Assumptions made

- Visualizers open in a new tab rather than in an iframe panel, so they keep their own CSP and full size.
- Monaco's chunk over 500 kB is accepted; no `chunkSizeWarningLimit` override.
- Production deploy uses the top-level `wrangler.toml` env (Worker `dsa`); stage uses `[env.stage]` (Worker `dsa-stage`).

## Suggested commit

`feat(playground): static build and /dsa deploy with visualizer links` (plus `docs(tracker): mark two-sum, product-except-self, crud solved`)

# 0002. Deploy the playground at rohangautam.dev/dsa/

- Status: accepted
- Date: 2026-12-15

## Context

The playground only ran under `pnpm play`: it read and wrote problem files through `/__fs/*`, an API in the Vite dev server (`playground/fsPlugin.js`). Nothing else blocked static hosting. The user wants it public, with the per-problem HTML visualizers openable from it.

Drivers: visitors can edit and run code (user's choice); no server to run or secure; the same branch-based CI deploy as `frontend-architecture-lab` (ADR-0006 there); a path on the main domain, not a new hostname.

## Options

1. **Do nothing.** Playground stays local only.
2. **Read-only site** (rendered approach notes, no editor). Small, but loses the runner, which is the point.
3. **Static playground, edits in localStorage (chosen).** Build-time bundle of every problem file; edits are saved per browser.
4. **Hosted file API** (Worker + KV/D1). Shared edits, but needs auth, abuse limits and storage for a practice repo.
5. **Subdomain** `dsa.rohangautam.dev`. Same build, but one more DNS record and certificate; the labs already use paths.

## Decision

Option 3, at `rohangautam.dev/dsa/` (stage: `stage.rohangautam.dev/dsa/`).

- `playground/src/api.ts` picks the adapter by `import.meta.env.DEV`: `api.dev.ts` (the `/__fs` API, disk) or `api.static.ts` (files bundled with `import.meta.glob(..., '?raw')`, edits overlaid from localStorage key `dsa-playground:edits:v1`). Validation and templates are shared in `playground/rules.ts`.
- All problems are published, `wip` included (user's choice).
- Visualizers: the `staticSite()` plugin in `fsPlugin.js` copies each `problems/**/*.html` unchanged to `dist/problems/` and lists them in `virtual:dsa-visualizers`. The header shows a link for each visualizer in the open file's folder, opening in a new tab.
- Hosting: Worker `dsa` (`dsa-stage` for stage) with static assets only, `[assets] base_path = "/dsa"` in `wrangler.toml`. No Worker code.
- Headers (`playground/public/_headers`): the playground CSP allows `'wasm-unsafe-eval'` (esbuild-wasm), `worker-src blob:` (runner) and inline styles (Monaco). Visualizers get their own CSP (`! Content-Security-Policy` detaches the first) with inline scripts allowed and `connect-src` limited to the Cloudflare Web Analytics beacon, which both CSPs allow.
- CI: `verify` now also runs `pnpm build`. Job `deploy` runs after `verify` on push only: `develop` deploys stage, `main` deploys production. Cloudflare secrets live in GitHub Environments `stage` (develop only) and `production` (main only).

## Consequences

- Edits on the public site never reach the repo; clearing site data loses them. The status bar says so.
- Build output is about 28 MB, mostly `esbuild.wasm` (13 MB, under the 25 MiB per-file limit). Monaco makes one chunk over Vite's 500 kB warning; accepted, since the editor loads once and is cached as immutable.
- Reverse: delete the `dsa` Workers and the `deploy` job; the dev playground is unchanged.

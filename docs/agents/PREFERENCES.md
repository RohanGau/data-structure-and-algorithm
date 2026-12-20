# Standing answers

Answers to questions already asked. Agents: check here before asking; add a line whenever the user answers a new one.

## People and places

- Owner: Rohan Kumar, GitHub `RohanGau`, domain `rohangautam.dev`. Repos side by side in `~/work`.
- Setup mirrors `frontend-architecture-lab` (hooks, CI, agent docs), adapted for unfinished practice.

## Toolchain

- Node 24 (`.nvmrc`), pnpm 10.14.0 (`packageManager`), ESM, TypeScript strict. npm is no longer used.
- Tests: Vitest. Formatting: Prettier with `.prettierrc` only.

## Ways of working

- Cross-repo consistency: `pnpm consistency` in `frontend-architecture-lab` (`scripts/check-consistency.mjs`) diffs shared files across js-fundamentals, data-structure-and-algorithm and frontend-architecture-lab. Chosen 2026-12-20 as the smallest option: LAB already has the most tooling and there is no shared repo. Not in `verify`/CI (CI checks out one repo). `scripts/check-agents.mjs` is identical everywhere; repo-specific checks go in `scripts/check-agents.local.mjs`.
- The user writes the solutions. Agents add stubs, tests, approach notes, visualizers and tooling, and give hints when asked.
- Unfinished problems: status marker in `docs/TRACKER.md` (`solved` blocks, `wip` reports only). Do not skip or delete failing tests to make gates green.
- CI: GitHub Actions only. **No GitLab CI** in this repo.
- Branches: `develop` is the working branch; `main` only via pull request with green `verify`. `develop` blocks force-push and deletion.
- Commits: conventional commits. Agents commit or push only when asked.

## Deploy

- Public playground at `rohangautam.dev/dsa/` (stage `stage.rohangautam.dev/dsa/`), deployed by CI per branch like the lab ([ADR-0002](../adr/0002-deploy-playground-at-dsa-path.md)).
- Visitors can edit and run; edits stay in their browser (localStorage). All problems are published, `wip` included.
- Visualizers open from the playground header in a new tab; the HTML files are copied unchanged.
- Web Vitals: `/dsa/` must meet Core Web Vitals; blocking Lighthouse budgets gate the deploy ([ADR-0003](../adr/0003-web-vitals-budgets.md)).
- Cloudflare secrets: GitHub Environments `stage` and `production`. The user sets `CLOUDFLARE_API_TOKEN`; agents never handle it.

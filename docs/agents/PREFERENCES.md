# Standing answers

Answers to questions already asked. Agents: check here before asking; add a line whenever the user answers a new one.

## People and places

- Owner: Rohan Kumar, GitHub `RohanGau`, domain `rohangautam.dev`. Repos side by side in `~/work`.
- Setup mirrors `frontend-architecture-lab` (hooks, CI, agent docs), adapted for unfinished practice.

## Toolchain

- Node 24 (`.nvmrc`), pnpm 10.14.0 (`packageManager`), ESM, TypeScript strict. npm is no longer used.
- Tests: Vitest. Formatting: Prettier with `.prettierrc` only.

## Ways of working

- The user writes the solutions. Agents add stubs, tests, approach notes, visualizers and tooling, and give hints when asked.
- Unfinished problems: status marker in `docs/TRACKER.md` (`solved` blocks, `wip` reports only). Do not skip or delete failing tests to make gates green.
- CI: GitHub Actions only. **No GitLab CI** in this repo.
- Branches: `develop` is the working branch; `main` only via pull request with green `verify`. `develop` blocks force-push and deletion.
- Commits: conventional commits. Agents commit or push only when asked.

## Later

- Deploy target when wanted: `rohangautam.dev/dsa/` (path on the main domain, like the labs at `/lab/<app>/`). Not set up yet; the playground needs a static mode first.

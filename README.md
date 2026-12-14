# DSA Practice (JS + TS)

One folder per topic; keep adding files inside.

```
problems/                 # everything you practice lives here; the playground auto-discovers it
  arrays/
    twoSum.js   twoSum.test.js     # vanilla JS
    twoSum.ts   twoSum.test.ts     # TypeScript
  linked-list/
    reverseList.js  reverseList.test.js
  stack/ ...              # any new folder you create under problems/ appears automatically
```

## Setup

Node 24 (`.nvmrc`) and pnpm 10 (`corepack enable`), then `pnpm install`. Installing also sets up the git hooks.

## Tests (Vitest)

- `pnpm test:watch` – re-run on save
- `pnpm test:all` – run everything once
- `pnpm exec vitest run arrays/twoSum` – one problem
- `pnpm typecheck:all` – type-check every `.ts` file

## Quality gates

Each problem folder has a status in [docs/TRACKER.md](docs/TRACKER.md): `solved` or `wip` ([ADR-0001](docs/adr/0001-tooling-and-solved-wip-gates.md)).

- `pnpm test` / `pnpm typecheck` – playground + `solved` problems must pass; `wip` tests run as a report only.
- `pnpm verify` – Prettier check, TRACKER check, typecheck, tests, build. Runs on `git push` and in GitHub Actions; pushes to `develop`/`main` then deploy stage/production.
- `pnpm vitals` – after `pnpm build`: Lighthouse mobile, median of 3, Core Web Vitals budgets for the playground and every visualizer ([ADR-0003](docs/adr/0003-web-vitals-budgets.md)). CI runs it before deploy.
- On commit: Prettier formats staged files; commit messages follow conventional commits (`feat(arrays): two sum`).
- Finished a problem? Set its row to `solved`.

## Run a file in the terminal

Write code in a file, save, run it. Output goes to your console:

- `node problems/arrays/twoSum.ts` (or `.js`), same as `pnpm run:file problems/arrays/twoSum.ts`
- `pnpm watch:file problems/arrays/twoSum.ts` re-runs automatically on every save.

Node runs `.ts` directly by stripping types (no build step). Rules: import siblings with the extension (`./helper.ts`), and use only "erasable" TypeScript (no `enum`, `namespace`, or constructor parameter properties; `pnpm typecheck:all` flags these). It does not type-check; use `pnpm typecheck:all` for that.

## Browser playground (React + Vite + Monaco)

`pnpm play` → http://localhost:5173/playground/

Public copy: https://rohangautam.dev/dsa/ (stage: https://stage.rohangautam.dev/dsa/). It runs the same files; edits are saved in your browser only. `pnpm preview` serves the production build at http://localhost:8788/dsa/. See [ADR-0002](docs/adr/0002-deploy-playground-at-dsa-path.md).

- **Sidebar**: every topic folder under `problems/` and its `.js`/`.ts` files (test files dimmed). It updates live: add, delete or edit files/folders from your own editor or the terminal and the sidebar follows (unsaved edits in the playground are never overwritten). **+ New problem** creates `<topic>/<name>.ts|js` plus a `.test` stub, creating the topic folder if needed. The folder name `problems` is set once, as `PROBLEMS_DIR` in `playground/fsPlugin.js`.
- **Editor**: Monaco with autocomplete and live TypeScript errors. Edits are saved with **Cmd/Ctrl+S** (● marks unsaved files): to disk under `pnpm play`, to localStorage on the public site.
- **◐ Visualizer links** in the header open the HTML visualizers in the open file's folder, in a new tab.
- **▶ Run** (Cmd/Ctrl+Enter): bundles the file with esbuild-wasm and runs it in a Web Worker; `console.log` goes to the Output panel.
- **✓ Run tests** (Cmd/Ctrl+Shift+Enter): runs the sibling `*.test.*` file. It supports `describe`, `it`/`test`, `it.each`, `it.todo/skip`, and common `expect` matchers (`toBe`, `toEqual`, `toStrictEqual`, `toThrow`, `.not`, ...). Same test files also run under Vitest.
- Runs are killed after 3s, so `while (true) {}` can't freeze the tab.
- Only relative imports and `vitest` are supported in the playground.
- File API (`/__fs/*`) exists in the dev server only; it is restricted to `<folder>/<file>.js|ts`.

For a richer view of the real suite: `pnpm exec vitest --ui` (after `pnpm add -D @vitest/ui`).

Conventions: a TS file imports siblings with the `.ts` extension (`./twoSum.ts`); JS uses `.js`.

Agents: see [AGENTS.md](AGENTS.md).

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

Node 24 (`.nvmrc`) and pnpm 12 (`corepack enable`), then `pnpm install`. Installing also sets up the git hooks.

## Tests (Vitest)

- `pnpm test:watch` – re-run on save
- `pnpm test:all` – run everything once
- `pnpm exec vitest run arrays/twoSum` – one problem
- `pnpm typecheck:all` – type-check every `.ts` file

## Quality gates

Each problem folder has a status in [docs/TRACKER.md](docs/TRACKER.md): `solved` or `wip` ([ADR-0001](docs/adr/0001-tooling-and-solved-wip-gates.md)).

- `pnpm test` / `pnpm typecheck` – playground + `solved` problems must pass; `wip` tests run as a report only.
- `pnpm verify` – Prettier check, TRACKER check, typecheck, tests, build. Runs on `git push` and in GitHub Actions; pushes to `develop`/`main` then deploy stage/production.
- `pnpm vitals` – after `pnpm build`: Lighthouse mobile, median of 3, Core Web Vitals budgets for the playground and every visualizer ([ADR-0003](docs/adr/0003-web-vitals-budgets.md)). CI runs it before deploy on the playground and changed visualizers, and on every page weekly.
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

The layout is shared with the JS playground ([ADR-0004](docs/adr/0004-shared-playground-shell.md)): pick a problem on the left, then six sections in this order, URL `#/<topic>/<problem>/<section>`.

- **Sidebar**: **Units** lists every problem folder by topic, with its TRACKER status (solved / wip). **Files** shows the raw `.js`/`.ts` tree (test files dimmed). Both update live when you add, delete or edit files from your own editor (unsaved playground edits are never overwritten). **+ New problem** creates `<topic>/<name>.ts|js` plus a `.test` stub. The folder name `problems` is set once, as `PROBLEMS_DIR` in `playground/fsPlugin.js`. On a phone the sidebar is a drawer (☰).
- **Overview**: the leading `/** … */` comment of the main file, else the intro of its approach note.
- **Code**: Monaco (loaded when you open this section) with autocomplete and live TypeScript errors, and a switcher for the problem's files. Save with **Cmd/Ctrl+S** (● marks unsaved files): to disk under `pnpm play`, to localStorage on the public site.
- **Run** (Cmd/Ctrl+Enter, or ▶ Run in the header): bundles the file with esbuild-wasm and runs it in a Web Worker; `console.log` is shown here.
- **Tests** (Cmd/Ctrl+Shift+Enter, or ✓ Run tests): runs the sibling `*.test.*` file. It supports `describe`, `it`/`test`, `it.each`, `it.todo/skip`, and common `expect` matchers (`toBe`, `toEqual`, `toStrictEqual`, `toThrow`, `.not`, ...). Same test files also run under Vitest.
- **Approach**: the `*approach.md` notes, rendered.
- **Visualizer**: the folder's HTML visualizers in a frame, plus "open in new tab".
- Runs are killed after 3s, so `while (true) {}` can't freeze the tab.
- Only relative imports and `vitest` are supported in the playground.
- File API (`/__fs/*`) exists in the dev server only; it is restricted to `<folder>/<file>.js|ts`.

For a richer view of the real suite: `pnpm exec vitest --ui` (after `pnpm add -D @vitest/ui`).

Conventions: a TS file imports siblings with the `.ts` extension (`./twoSum.ts`); JS uses `.js`.

Agents: see [AGENTS.md](AGENTS.md).

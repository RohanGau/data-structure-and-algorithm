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

## Tests (Vitest)
- `npm run test:watch` – re-run on save
- `npm test` – run all once
- `npx vitest run arrays/twoSum` – one problem
- `npm run typecheck` – type-check `.ts` files

## Run a file in the terminal
Write code in a file, save, run it. Output goes to your console:
- `node problems/arrays/twoSum.ts` (or `.js`), same as `npm run run:file -- problems/arrays/twoSum.ts`
- `npm run watch:file -- problems/arrays/twoSum.ts` re-runs automatically on every save.

Node runs `.ts` directly by stripping types (no build step). Rules: import siblings with the extension (`./helper.ts`), and use only "erasable" TypeScript (no `enum`, `namespace`, or constructor parameter properties; `npm run typecheck` flags these). It does not type-check; use `npm run typecheck` for that.

## Browser playground (React + Vite + Monaco)
`npm run play` → http://localhost:5173/playground/

- **Sidebar**: every topic folder under `problems/` and its `.js`/`.ts` files (test files dimmed). It updates live: add, delete or edit files/folders from your own editor or the terminal and the sidebar follows (unsaved edits in the playground are never overwritten). **+ New problem** creates `<topic>/<name>.ts|js` plus a `.test` stub, creating the topic folder if needed. The folder name `problems` is set once, as `PROBLEMS_DIR` in `playground/fsPlugin.js`.
- **Editor**: Monaco with autocomplete and live TypeScript errors. Edits are saved to disk with **Cmd/Ctrl+S** (● marks unsaved files).
- **▶ Run** (Cmd/Ctrl+Enter): bundles the file with esbuild-wasm and runs it in a Web Worker; `console.log` goes to the Output panel.
- **✓ Run tests** (Cmd/Ctrl+Shift+Enter): runs the sibling `*.test.*` file. It supports `describe`, `it`/`test`, `it.each`, `it.todo/skip`, and common `expect` matchers (`toBe`, `toEqual`, `toStrictEqual`, `toThrow`, `.not`, ...). Same test files also run under Vitest.
- Runs are killed after 3s, so `while (true) {}` can't freeze the tab.
- Only relative imports and `vitest` are supported in the playground.
- File API (`/__fs/*`) exists in the dev server only; it is restricted to `<folder>/<file>.js|ts`.

For a richer view of the real suite: `npx vitest --ui` (after `npm i -D @vitest/ui`).

Conventions: a TS file imports siblings with the `.ts` extension (`./twoSum.ts`); JS uses `.js`.

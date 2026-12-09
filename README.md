# DSA Practice (JS + TS)

One folder per topic; keep adding files inside.

```
arrays/
  twoSum.js   twoSum.test.js     # vanilla JS
  twoSum.ts   twoSum.test.ts     # TypeScript
linked-list/
  reverseList.js  reverseList.test.js
stack/ ...                       # create any new topic folder
```

## Tests (Vitest)
- `npm run test:watch` – re-run on save
- `npm test` – run all once
- `npx vitest run arrays/twoSum` – one problem
- `npm run typecheck` – type-check `.ts` files

## Browser playground
`npm run play` → opens http://localhost:5173/playground/
- Pick any file from a topic folder (auto-discovered), or `(scratch)`.
- Choose JavaScript / TypeScript, press **Run** (Ctrl/Cmd+Enter).
- `console.log` output appears on the right; `test()` / `expect()` globals are available for quick checks.
- Edits live in the browser only; copy them back to your file.

Conventions: importing a TS file from a TS test uses the `.ts` extension (`./twoSum.ts`); JS uses `.js`.

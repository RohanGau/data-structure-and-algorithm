# Glossary

Terms with a repo-specific meaning.

- **Problem folder**: a folder under `problems/` that directly holds `.js`/`.ts` files. One TRACKER row each.
- **solved**: TRACKER status; the folder must have tests, typecheck and pass its tests in hooks and CI.
- **wip**: TRACKER status; tests run as a report only. Default for folders missing from the TRACKER.
- **Gate**: `scripts/gate.mjs`; `pnpm verify` runs it in pre-push and CI.
- **Playground**: the browser editor in `playground/`. Dev mode (`pnpm play`) saves to disk; static mode (`pnpm build`, the public site) saves to localStorage.
- **Visualizer**: a self-contained `problems/**/*.html` page; linked from the playground header for the open file's folder.
- **Approach note**: `<name>-approach.md` in a problem folder: the idea, complexity, pitfalls and follow-ups. Required for `solved` rows (`pnpm check`).
- **assistant draft: owner to rewrite**: TRACKER note on a row whose approach note and visualizer were written by an assistant, not the owner. Remove it once the owner has rewritten the note.
- **Amortised O(n)**: total work over the whole run, not per step. A `while` inside a `for` stays O(n) when each item is added and removed at most once (monotonic stack, sliding window).
- **Monotonic stack**: a stack kept in sorted order (here falling temperatures). Popping on a violation answers the popped items. See Daily Temperatures.
- **Sliding window**: a range `[start, end]` that grows at one end and shrinks at the other, kept valid by a rule (no repeats). See Longest Unique Substring.
- **Closed range**: binary search over `[lo, hi]` where both ends are still candidates; loop while `lo <= hi` and move past `mid`.
- **Complement**: `target - num`, the value Two Sum looks up in its map of seen values.
- **BFS / level order**: visit a tree one depth at a time, using a queue or one array per level.
- **Bounds (min, max)**: the open interval a node must fall inside in Validate BST; set by all ancestors, not just the parent.
- **Vitals budget**: Lighthouse limits for LCP, CLS, TBT and accessibility that every visualizer and the playground must meet (`pnpm vitals`).

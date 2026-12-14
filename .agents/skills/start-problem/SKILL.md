---
name: start-problem
description: Adds a new DSA problem folder (JS and TS solution stubs, tests, approach note) and its TRACKER row as wip, or resumes a wip problem by running its tests and listing what fails. Use when the user names a problem, says "next problem", or asks to continue one.
metadata:
  repo: data-structure-and-algorithm
---

# Start problem

## New problem

1. Pick the folder: `problems/<topic>/<problem-slug>/` (kebab-case). One folder per approach when comparing approaches, as in `problems/linked-list/palindrome/*`.
2. Create `index.js` and `index.ts` exporting the function with an empty body (`// TODO`), plus `index.test.js` and `index.test.ts` with the same cases: the problem's examples, then edge cases (empty input, one element, duplicates, negatives, large input).
3. Create `<problem-slug>-approach.md` with the headings: Problem, Constraints, Approach, Complexity, Pitfalls. Leave Approach empty for the user.
4. Add a TRACKER row with status `wip`.
5. Run `pnpm check`. Do not write the solution unless the user asks.

## Resume a wip problem

1. Run `pnpm exec vitest run <folder>/*.test.*` and `pnpm typecheck:all`; summarise failures for that folder only.
2. Offer a hint, not the fix.

## Mark solved

When the folder's tests pass and `pnpm typecheck:all` shows no errors in it, set the row to `solved`, clear its Notes, and run `pnpm verify`.

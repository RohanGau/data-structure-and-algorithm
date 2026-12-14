# Problem tracker

Every folder under `problems/` that holds solution files (`*.js`, `*.ts`) is one row. `scripts/gate.mjs` reads the **Status** column ([ADR-0001](adr/0001-tooling-and-solved-wip-gates.md)):

- `solved`: must have tests, typecheck and pass them in hooks and CI.
- `wip`: tests and typecheck run as a report only and never block a commit, push or CI.

A folder missing from this table counts as `wip` and `pnpm check` warns about it. Flip a row to `solved` when its tests pass and `pnpm typecheck:all` shows no errors for it.

| Problem                              | Folder                                              | Status | Notes                          |
| ------------------------------------ | --------------------------------------------------- | ------ | ------------------------------ |
| Two sum                              | `problems/arrays`                                   | wip    | stub (`// TODO`); 8 tests fail |
| Encode and decode strings            | `problems/arrays/encoded`                           | solved |                                |
| Product of array except self         | `problems/arrays/product-expect-self`               | wip    | 38 tests fail; 5 type errors   |
| Top K frequent elements              | `problems/arrays/top-k-element`                     | solved |                                |
| Linked list CRUD                     | `problems/linked-list/crud`                         | wip    | tests fail; 3 type errors      |
| Palindrome list: array + two pointer | `problems/linked-list/palindrome/array-two-pointer` | wip    | no tests yet                   |
| Palindrome list: recursion           | `problems/linked-list/palindrome/recursion`         | wip    | no tests yet                   |
| Palindrome list: second half         | `problems/linked-list/palindrome/second-half`       | wip    | no tests yet; 1 type error     |
| Palindrome list: stack               | `problems/linked-list/palindrome/stack`             | wip    | no tests yet                   |
| Reverse list: pointers               | `problems/linked-list/reverse/pointer`              | wip    | tests pass; 1 type error       |
| Reverse list: recursive              | `problems/linked-list/reverse/recursive`            | solved |                                |
| Reverse between m and n              | `problems/linked-list/reverse/reverse-between`      | solved |                                |
| Reverse in groups of k               | `problems/linked-list/reverse/reverse-k-node`       | wip    | tests pass; 2 type errors      |

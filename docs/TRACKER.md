# Problem tracker

Every folder under `problems/` that holds solution files (`*.js`, `*.ts`) is one row. `scripts/gate.mjs` reads the **Status** column ([ADR-0001](adr/0001-tooling-and-solved-wip-gates.md)):

- `solved`: must have tests, typecheck and pass them in hooks and CI.
- `wip`: tests and typecheck run as a report only and never block a commit, push or CI.

A folder missing from this table counts as `wip` and `pnpm check` warns about it. Flip a row to `solved` when its tests pass and `pnpm typecheck:all` shows no errors for it.

| Problem                              | Folder                                              | Status | Notes |
| ------------------------------------ | --------------------------------------------------- | ------ | ----- |
| Two sum                              | `problems/arrays`                                   | solved |       |
| Encode and decode strings            | `problems/arrays/encoded`                           | solved |       |
| Product of array except self         | `problems/arrays/product-expect-self`               | solved |       |
| Top K frequent elements              | `problems/arrays/top-k-element`                     | solved |       |
| Linked list CRUD                     | `problems/linked-list/crud`                         | solved |       |
| Palindrome list: array + two pointer | `problems/linked-list/palindrome/array-two-pointer` | solved |       |
| Palindrome list: recursion           | `problems/linked-list/palindrome/recursion`         | solved |       |
| Palindrome list: second half         | `problems/linked-list/palindrome/second-half`       | solved |       |
| Palindrome list: stack               | `problems/linked-list/palindrome/stack`             | solved |       |
| Reverse list: pointers               | `problems/linked-list/reverse/pointer`              | solved |       |
| Reverse list: recursive              | `problems/linked-list/reverse/recursive`            | solved |       |
| Reverse between m and n              | `problems/linked-list/reverse/reverse-between`      | solved |       |
| Reverse in groups of k               | `problems/linked-list/reverse/reverse-k-node`       | solved |       |
| Valid parentheses                    | `problems/stack/valid-parentheses`                  | solved |       |
| Daily temperatures                   | `problems/stack/daily-temperatures`                 | solved |       |
| Group anagrams                       | `problems/hash-map/group-anagrams`                  | solved |       |
| Longest substring without repeats    | `problems/sliding-window/longest-unique-substring`  | solved |       |
| Binary search                        | `problems/binary-search/binary-search`              | solved |       |
| Search in rotated sorted array       | `problems/binary-search/search-rotated`             | solved |       |
| Maximum depth of binary tree         | `problems/trees/max-depth`                          | solved |       |
| Level order traversal                | `problems/trees/level-order`                        | solved |       |
| Validate binary search tree          | `problems/trees/validate-bst`                       | solved |       |

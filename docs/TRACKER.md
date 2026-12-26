# Problem tracker

Every folder under `problems/` that holds solution files (`*.js`, `*.ts`) is one row. `scripts/gate.mjs` reads the **Status** column ([ADR-0001](adr/0001-tooling-and-solved-wip-gates.md)):

- `solved`: must have tests and an approach note (`*approach.md` in the folder), typecheck and pass the tests in hooks and CI.
- `wip`: tests and typecheck run as a report only and never block a commit, push or CI.

A folder missing from this table counts as `wip` and `pnpm check` warns about it. Flip a row to `solved` when its tests pass and `pnpm typecheck:all` shows no errors for it.

| Problem                              | Folder                                              | Status | Notes                             |
| ------------------------------------ | --------------------------------------------------- | ------ | --------------------------------- |
| Two sum                              | `problems/arrays`                                   | solved |                                   |
| Encode and decode strings            | `problems/arrays/encoded`                           | solved |                                   |
| Product of array except self         | `problems/arrays/product-expect-self`               | solved |                                   |
| Top K frequent elements              | `problems/arrays/top-k-element`                     | solved |                                   |
| Linked list CRUD                     | `problems/linked-list/crud`                         | solved |                                   |
| Palindrome list: array + two pointer | `problems/linked-list/palindrome/array-two-pointer` | solved |                                   |
| Palindrome list: recursion           | `problems/linked-list/palindrome/recursion`         | solved |                                   |
| Palindrome list: second half         | `problems/linked-list/palindrome/second-half`       | solved |                                   |
| Palindrome list: stack               | `problems/linked-list/palindrome/stack`             | solved |                                   |
| Reverse list: pointers               | `problems/linked-list/reverse/pointer`              | solved |                                   |
| Reverse list: recursive              | `problems/linked-list/reverse/recursive`            | solved |                                   |
| Reverse between m and n              | `problems/linked-list/reverse/reverse-between`      | solved |                                   |
| Reverse in groups of k               | `problems/linked-list/reverse/reverse-k-node`       | solved |                                   |
| Valid parentheses                    | `problems/stack/valid-parentheses`                  | solved | assistant draft: owner to rewrite |
| Daily temperatures                   | `problems/stack/daily-temperatures`                 | solved | assistant draft: owner to rewrite |
| Group anagrams                       | `problems/hash-map/group-anagrams`                  | solved | assistant draft: owner to rewrite |
| Longest substring without repeats    | `problems/sliding-window/longest-unique-substring`  | solved | assistant draft: owner to rewrite |
| Binary search                        | `problems/binary-search/binary-search`              | solved | assistant draft: owner to rewrite |
| Search in rotated sorted array       | `problems/binary-search/search-rotated`             | solved | assistant draft: owner to rewrite |
| Maximum depth of binary tree         | `problems/trees/max-depth`                          | solved | assistant draft: owner to rewrite |
| Level order traversal                | `problems/trees/level-order`                        | solved | assistant draft: owner to rewrite |
| Validate binary search tree          | `problems/trees/validate-bst`                       | solved | assistant draft: owner to rewrite |

## Decisions (shared index)

Each repo keeps its own ADR numbering (no renumbering). Same decisions, one link per repo (the playground shell has no LAB entry: the lab has no playground); this repo's links are relative, the others are GitHub URLs. `scripts/check-agents.mjs` checks that every ADR here is indexed and that sibling links resolve when the sibling is checked out. `frontend-architecture-lab/scripts/check-consistency.mjs` checks the shared files across all three.

- Tooling: [js-fundamentals ADR-0001](https://github.com/RohanGau/js-fundamentals/blob/main/docs/adr/0001-pnpm-hooks-ci.md), [data-structure-and-algorithm ADR-0001](adr/0001-tooling-and-solved-wip-gates.md), [frontend-architecture-lab ADR-0003](https://github.com/RohanGau/frontend-architecture-lab/blob/main/docs/adr/0003-git-hooks-and-ci.md)
- Deploy: [js-fundamentals ADR-0002](https://github.com/RohanGau/js-fundamentals/blob/main/docs/adr/0002-deploy-playground-at-js-path.md), [data-structure-and-algorithm ADR-0002](adr/0002-deploy-playground-at-dsa-path.md), [frontend-architecture-lab ADR-0006](https://github.com/RohanGau/frontend-architecture-lab/blob/main/docs/adr/0006-deploy-from-ci-by-branch.md)
- Web Vitals: [js-fundamentals ADR-0003](https://github.com/RohanGau/js-fundamentals/blob/main/docs/adr/0003-web-vitals-budgets.md), [data-structure-and-algorithm ADR-0003](adr/0003-web-vitals-budgets.md), [frontend-architecture-lab ADR-0007](https://github.com/RohanGau/frontend-architecture-lab/blob/main/docs/adr/0007-web-vitals-budgets-gate-every-lab.md)
- Playground shell: [js-fundamentals ADR-0004](https://github.com/RohanGau/js-fundamentals/blob/main/docs/adr/0004-shared-playground-shell.md), [data-structure-and-algorithm ADR-0004](adr/0004-shared-playground-shell.md)
- Learning releases: [js-fundamentals ADR-0005](https://github.com/RohanGau/js-fundamentals/blob/main/docs/adr/0005-playground-builds-from-a-learning-release.md), [data-structure-and-algorithm ADR-0005](adr/0005-playground-builds-from-a-learning-release.md), [frontend-architecture-lab ADR-0011](https://github.com/RohanGau/frontend-architecture-lab/blob/main/docs/adr/0011-topic-pages-can-build-from-a-learning-release.md)

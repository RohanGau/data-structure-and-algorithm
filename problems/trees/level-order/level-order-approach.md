# Binary Tree Level Order Traversal (`levelOrder(root)`) — Interview Notes

> **Assistant draft: owner to rewrite.** Written by an assistant as study notes, not by the owner. Replace it with your own explanation once you have re-derived the solution.

This note maps to `levelOrder()` in [`index.ts`](./index.ts). Step through it in [`level-order-visualizer.html`](./level-order-visualizer.html). Tests: [`index.test.ts`](./index.test.ts).

**Problem:** return the node values grouped by level, top to bottom, left to right: `[[3], [9, 20], [15, 7]]`.

---

## 1. 30-Second Pitch

> "This is breadth-first search. I hold the current level in an array, record its values as one row, then build the next level from the children of those nodes, left before right. Repeat until a level is empty. Each node is handled once: **O(n) time**, and the extra space is the widest level, **O(w)**."

---

## 2. Walk-Through of the Code

1. Empty tree: return `[]`, not `[[]]`.
2. `level` starts as `[root]`.
3. Each loop turn pushes `level.map(node => node.val)` as one row.
4. Build `next` from the non-null children of every node in `level`, then `level = next`.

This version swaps whole arrays per level, so the level boundary is explicit. The classic queue version needs `const size = queue.length` captured before the inner loop to find the same boundary.

---

## 3. Dry Run

Tree `[3, 9, 20, null, null, 15, 7]`

| turn | `level`   | row pushed | `next`    |
| ---- | --------- | ---------- | --------- |
| 0    | `[3]`     | `[3]`      | `[9, 20]` |
| 1    | `[9, 20]` | `[9, 20]`  | `[15, 7]` |
| 2    | `[15, 7]` | `[15, 7]`  | `[]`      |

`next` is empty, so the loop ends. Result `[[3], [9, 20], [15, 7]]`.

---

## 4. Queue vs Array-per-Level

| Version                     | Boundary found by                 | Note                                                  |
| --------------------------- | --------------------------------- | ----------------------------------------------------- |
| Array per level (this code) | The array itself                  | Allocates one array per level                         |
| Queue + `size` snapshot     | `size = queue.length` before loop | Do not read `queue.length` inside the loop            |
| `queue.shift()` in JS       | Same                              | `shift` is O(n) on large arrays; use an index pointer |

---

## 5. Pitfalls

- **Reading `queue.length` inside the inner loop:** it grows as children are added, mixing levels.
- **Pushing `null` children** and crashing on `node.val` later.
- **Returning `[[]]`** for an empty tree.
- **Right before left:** flips every row.
- **Recursion** works with a `depth` argument (`result[depth]`), but it is DFS pretending to be BFS.

---

## 6. Follow-Ups

1. **Zigzag level order:** reverse every other row.
2. **Right side view, level averages, largest value per row:** same loop, different row reduction.
3. **Bottom-up order:** reverse the result at the end.
4. **Connect next pointers across a level:** the same traversal, using `next` links.

---

> **Back:** [Max Depth](../max-depth/max-depth-approach.md). **Next:** [Validate BST](../validate-bst/validate-bst-approach.md).

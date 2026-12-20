# Maximum Depth of Binary Tree (`maxDepth(root)`) — Interview Notes

> **Assistant draft: owner to rewrite.** Written by an assistant as study notes, not by the owner. Replace it with your own explanation once you have re-derived the solution.

This note maps to `maxDepth()` in [`index.ts`](./index.ts). Step through it in [`max-depth-visualizer.html`](./max-depth-visualizer.html). Tests: [`index.test.ts`](./index.test.ts).

**Problem:** return the number of nodes on the longest path from the root down to a leaf. An empty tree has depth `0`.

---

## 1. 30-Second Pitch

> "The depth of a tree is one more than the deeper of its two subtrees, and a null tree has depth zero. That is a two-line recursion. It visits each node once: **O(n) time**. The call stack is as deep as the tree is tall, so **O(h) space**, which is O(log n) for a balanced tree and O(n) for a skewed one."

---

## 2. Walk-Through of the Code

```ts
if (root === null) return 0;
return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
```

1. **Base case:** `null` returns `0`. This also handles a leaf: both children are `null`, so `1 + max(0, 0) = 1`.
2. **Recursive case:** ask each child for its depth, take the larger, add one for the current node.

---

## 3. Dry Run

Tree `[3, 9, 20, null, null, 15, 7]`:

| node | left depth | right depth | returns |
| ---- | ---------- | ----------- | ------- |
| 9    | 0          | 0           | 1       |
| 15   | 0          | 0           | 1       |
| 7    | 0          | 0           | 1       |
| 20   | 1          | 1           | 2       |
| 3    | 1          | 2           | **3**   |

---

## 4. Alternatives

| Approach                   | Time | Space              | Notes                                                                   |
| -------------------------- | ---- | ------------------ | ----------------------------------------------------------------------- |
| Recursive DFS (this code)  | O(n) | O(h)               | Shortest to write                                                       |
| BFS by level               | O(n) | O(w), widest level | Count levels; see [Level Order](../level-order/level-order-approach.md) |
| Iterative DFS with a stack | O(n) | O(h)               | Avoids recursion limits on very deep trees                              |

---

## 5. Pitfalls

- **Counting edges vs nodes:** LeetCode counts nodes, so a single node is depth `1`, not `0`.
- **Returning `1` for null** instead of `0`.
- **Stack overflow** on a skewed tree of around 10,000+ nodes in JS. Use the iterative form if depth can be large.
- **Using `Math.max` on one child only** when a node has a single child.
- **Confusing depth with height:** depth counts from the root down, height from a node down to its deepest leaf. Here they give the same number for the root.

---

## 6. Follow-Ups

1. **Minimum depth:** the nearest _leaf_, not the nearest null. A node with one child must follow that child.
2. **Balanced binary tree, diameter of a tree:** compute heights bottom-up and combine in the same recursion.
3. **N-ary tree depth:** take the max over all children.

---

> **Next:** [Level Order Traversal](../level-order/level-order-approach.md) and [Validate BST](../validate-bst/validate-bst-approach.md).

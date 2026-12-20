# Validate Binary Search Tree (`isValidBST(root, min, max)`) — Interview Notes

> **Assistant draft: owner to rewrite.** Written by an assistant as study notes, not by the owner. Replace it with your own explanation once you have re-derived the solution.

This note maps to `isValidBST()` in [`index.ts`](./index.ts). Step through it in [`validate-bst-visualizer.html`](./validate-bst-visualizer.html). Tests: [`index.test.ts`](./index.test.ts).

**Problem:** return `true` when every node's left subtree holds only smaller values and its right subtree only larger values. Duplicates are invalid.

---

## 1. 30-Second Pitch

> "The common wrong answer compares each node only with its parent. A node deep in the right subtree must still be larger than the root. So I pass down an allowed open interval `(min, max)`. Going left sets `max = node.val`, going right sets `min = node.val`. A node outside its interval fails. Each node is visited once: **O(n) time, O(h) space**."

---

## 2. Walk-Through of the Code

1. Defaults `min = -Infinity`, `max = Infinity`: the root may be anything.
2. `null` returns `true`: an empty subtree breaks no rule.
3. `root.val <= min || root.val >= max` returns `false`. The comparisons are non-strict on the failing side, so equal values are rejected.
4. Both subtrees must pass: left gets `(min, root.val)`, right gets `(root.val, max)`.

---

## 3. Dry Run: the classic trap

Tree `[5, 4, 6, null, null, 3, 7]`. Every node is fine against its parent, but `3` sits in the right subtree of `5`.

| node | allowed range | result            |
| ---- | ------------- | ----------------- |
| 5    | (-∞, +∞)      | ok                |
| 4    | (-∞, 5)       | ok                |
| 6    | (5, +∞)       | ok                |
| 3    | (5, 6)        | **fails**: 3 <= 5 |

A parent-only check would accept this tree.

---

## 4. Alternatives

| Approach                         | Time | Space | Notes                                                                         |
| -------------------------------- | ---- | ----- | ----------------------------------------------------------------------------- |
| Bounds recursion (this code)     | O(n) | O(h)  | Fails fast, easy to explain                                                   |
| In-order traversal, check sorted | O(n) | O(h)  | A BST's in-order output is strictly increasing. Track only the previous value |
| Collect in-order into an array   | O(n) | O(n)  | Simple but uses more memory                                                   |

---

## 5. Pitfalls

- **Parent-only comparison** (above).
- **Using `<` and `>` for the failing test:** lets duplicates like `[2, 2, 2]` pass.
- **Sentinel values such as `Number.MIN_SAFE_INTEGER`** instead of `±Infinity`: a node holding that value is wrongly rejected. Infinity avoids it.
- **Passing `root.val` to the wrong side:** left lowers `max`, right raises `min`.
- **Public signature:** the optional `min` and `max` parameters leak into the API. Fine for practice; a wrapper hides them.

---

## 6. Follow-Ups

1. **Allow duplicates on one side?** Make one comparison non-strict, and say which side.
2. **Kth smallest in a BST, recover a BST with two swapped nodes:** in-order traversal.
3. **Lowest common ancestor in a BST:** use the ordering to walk down one path.
4. **Deep trees:** recursion depth is the tree height; switch to an iterative in-order if it can be large.

---

> **Back:** [Level Order](../level-order/level-order-approach.md), [Max Depth](../max-depth/max-depth-approach.md).

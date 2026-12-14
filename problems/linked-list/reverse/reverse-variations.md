# Linked List Reversal — Interview Follow-Ups & Variations

> Prerequisite: Master the in-place iterative pointer approach in [reverse-pointer-approach.md](./pointer/reverse-pointer-approach.md) (implemented in [`reversePointer.ts`](./pointer/reversePointer.ts)) first.

Once you nail the standard **iterative 3-pointer approach** ($O(n)$ time, $O(1)$ space), interviewers typically pivot to three other variations or approaches to test whether you understand recursion, pointer manipulation, and problem constraints:

| Approach / Variation                                 | Time   | Space               | Why Interviewers Ask It                                                                    |
| ---------------------------------------------------- | ------ | ------------------- | ------------------------------------------------------------------------------------------ |
| **1. Recursive Reversal**                            | $O(n)$ | $O(n)$ (call stack) | Tests whether you can think recursively and unwind a call stack without losing references. |
| **2. Reverse Between Positions (`left` to `right`)** | $O(n)$ | $O(1)$              | Tests boundary/edge-case handling (reconnecting the sub-list back into the main list).     |
| **3. Reverse Nodes in $k$-Group**                    | $O(n)$ | $O(1)$ or $O(n/k)$  | A classic "Hard" follow-up combining traversal, reversal, and sub-list stitching.          |

---

## 1. Recursive Approach (Same Problem, Different Technique)

Instead of a `while` loop, you trust the recursive call to reverse everything _after_ the current node, then fix the current node's pointer on the way back up the call stack.

**The mental model:**

1. **Base case:** If `head === null || head.next === null`, return `head` (this becomes the new head of the reversed list).
2. **Recurse:** `newHead = reverseRecursive(head.next)` — assume the rest of the list is now reversed, and `head.next` is currently the _tail_ of that reversed portion.
3. **Flip the link:** Set `head.next.next = head` (the node after `head` now points back to `head`).
4. **Break the old link:** Set `head.next = null` so the original first node doesn't create a cycle.

_Interview tip:_ Interviewers almost always ask for the **space complexity** here. Even though you don't allocate new nodes, the recursion stack uses **$O(n)$ space** (and can cause a stack overflow on very large lists), which is why the iterative $O(1)$ space solution is preferred in production.

---

## 2. Reverse a Sub-list (`left` to `right` — LeetCode 92)

Instead of reversing the whole list, you reverse only nodes from position `left` to `right` in one pass (e.g., turning `1 → 2 → 3 → 4 → 5` with `left = 2, right = 4` into `1 → 4 → 3 → 2 → 5`).

**Key concepts tested:**

- Using a **dummy node** before `head` so reversing starting at index `1` (`left = 1`) doesn't require special `if` statements.
- Tracking two anchor nodes (`nodeBeforeLeft` and `originalLeftNode`) so you can stitch the reversed middle segment back to the prefix and suffix once the loop finishes.

---

## 3. Reverse Nodes in $k$-Group (LeetCode 25)

You reverse the list in chunks of size $k$ (e.g., for `1 → 2 → 3 → 4 → 5` and `k = 2`, you get `2 → 1 → 4 → 3 → 5`). If fewer than $k$ nodes remain at the end, you usually leave them as-is.

**Key concepts tested:**

- Checking ahead $k$ steps before reversing a group.
- Combining sub-list reversal with group-to-group pointer stitching.

---

## 4. Stack / Array Approach (Brute Force — What to Avoid)

Pushing all nodes or values onto a stack and popping them to rebuild the list works in $O(n)$ time, but uses **$O(n)$ extra memory**. In an interview, mention this briefly only if asked for a naive baseline, then immediately pivot to the $O(1)$ in-place pointer approach.

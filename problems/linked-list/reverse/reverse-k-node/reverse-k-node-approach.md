# Reverse Nodes in $k$-Group (`reverseKNode(k)`) — Tier-1 Interview Guide

This note maps directly to `reverseKNode(k)` in [`index.ts`](./index.ts) (verified in [`index.test.ts`](./index.test.ts)). Step through the group scanning, severing, recursive reversal, and stitching live in [`reverse-k-node-visualizer.html`](./reverse-k-node-visualizer.html).

---

## 1. 30-Second Opening Pitch

> "To reverse nodes in groups of `k` in **O(n) time**, I walk the list with a scout pointer `curr` and a group counter `i` starting at `1`, while keeping `head` anchored at the start of the current group and `prevGroupTail` at the end of the previous reversed group. Whenever `i === k`, I save `next = curr.next`, sever `curr.next = null` to isolate the `k`-node chunk, reverse it so `head` becomes the group's new tail, stitch `prevGroupTail.next` (or `this.head` for group 1) to the reversed front, and reconnect `head.next = next`. If fewer than `k` nodes remain at the end, `i` never reaches `k` and those trailing nodes stay untouched."

---

## 2. Walkthrough of Your Current Code

### Guard (Always state this before coding)

```ts
if (!this.head || k <= 1) return;
```

- An empty list has nothing to reverse.
- `k <= 1` (including `k = 1`, `0`, or negative values) leaves every group of size `1` unchanged, so exiting immediately avoids unnecessary pointer work.

### Pointer Roles

| Pointer / Counter | Purpose                                                                             |
| ----------------- | ----------------------------------------------------------------------------------- |
| `i`               | 1-based position inside the current candidate group (`1..k`).                       |
| `head`            | First node of the current group (after reversal, it becomes that group's **tail**). |
| `curr`            | Scout pointer walking node-by-node until `i === k`.                                 |
| `prevGroupTail`   | Tail of the most recently reversed group (`null` before group 1 is reversed).       |
| `newNode`         | Becomes the new `this.head` once the first complete `k`-group is reversed.          |

### Group Scan & Re-Stitching Loop

```ts
while (curr !== null) {
  if (i === k) {
    const next = curr.next;
    curr.next = null; // isolate the k-node group
    const node = reverse(head); // node = new group front; head = new group tail

    if (prevGroupTail === null) {
      newNode = node; // group 1 sets the overall list head
    } else {
      prevGroupTail.next = node; // link previous group's tail to this group's front
    }

    head.next = next; // connect this group's tail to the rest of the list
    prevGroupTail = head; // advance prevGroupTail to this group's tail
    i = 1;
    head = next;
    curr = next;
  } else {
    i++;
    curr = curr.next;
  }
}
```

Why `head.next = next` matters on **every** group:

- If the remaining suffix has **fewer than `k` nodes**, the `while` loop will finish without entering `if (i === k)` again. Because `head.next = next` already connected the last reversed group's tail to the start of the leftover suffix, the remaining nodes stay intact automatically with zero post-loop cleanup.
- If `k > this.length`, `i` never hits `k`, `newNode` stays `null`, and `if (newNode !== null) this.head = newNode;` leaves the original list completely unchanged.

### Isolated Group Reversal Helper

```ts
function reverse(node: ListNode<T> | null = null): ListNode<T> | null {
  if (node === null || node.next === null) return node;
  const newNode = reverse(node.next);
  node.next.next = node;
  node.next = null;
  return newNode;
}
```

- Severing `curr.next = null` before calling `reverse(head)` ensures recursion stops cleanly at the `k`-th node and returns the group's new front (`node`), while `head` now has `head.next === null` and is ready to be stitched to `next`.

---

## 3. Dry-Run Trace (`[10, 20, 30, 40, 50, 60, 70]`, `k = 2`)

1. **Group 1 (`10 -> 20`):**
   - `i = 1` at `10` → advance to `20`, `i = 2`.
   - `i === k`: `next = 30`, cut `20.next = null`, `reverse(10)` → `20 -> 10 -> null` (`node = 20`).
   - `prevGroupTail === null` → `newNode = 20`.
   - Stitch `10.next = 30`, `prevGroupTail = 10`, reset `i = 1, head = 30, curr = 30`.
   - List so far: `20 -> 10 -> 30 -> 40 -> 50 -> 60 -> 70 -> null`.
2. **Group 2 (`30 -> 40`):**
   - `i === k` at `40`: `next = 50`, cut `40.next = null`, `reverse(30)` → `40 -> 30 -> null` (`node = 40`).
   - `prevGroupTail.next = 40` (`10 -> 40`), stitch `30.next = 50`, `prevGroupTail = 30`.
3. **Group 3 (`50 -> 60`):**
   - `i === k` at `60`: `next = 70`, cut `60.next = null`, `reverse(50)` → `60 -> 50 -> null` (`node = 60`).
   - `prevGroupTail.next = 60` (`30 -> 60`), stitch `50.next = 70`, `prevGroupTail = 50`.
4. **Leftover (`70`):**
   - `i = 1` at `70` → `i = 2`, `curr = null` → loop ends! `70` stays in place.
5. **Final Head:**
   - `this.head = newNode` (`20`) → `20 -> 10 -> 40 -> 30 -> 60 -> 50 -> 70 -> null`.

---

## 4. Complexity Analysis

- **Time Complexity: `O(n)`** — The scout pointer `curr` visits each of the `n` nodes once, and each node inside a complete `k`-group is visited once during `reverse(head)`. Total pointer operations are bounded by `2n`.
- **Space Complexity: `O(k)`** — `reverse()` is recursive over an isolated slice of length `k`, so the call stack reaches depth `k` at most (one group at a time; stack frames are freed before the next group begins).

---

## 5. Tier-1 Interview Follow-Ups & Edge-Case Callouts

1. **"Can you bring space down from `O(k)` to strict `O(1)`?"**
   - **Yes — Iterative 3-pointer reversal:** Replace the recursive `reverse(head)` helper with a `while` loop (`prev`, `curr`, `next`). That eliminates the `O(k)` call stack and prevents stack overflow when `k` is large (e.g., `k = 100_000`), matching the optimal `O(n)` time, `O(1)` space LeetCode 25 solution.
2. **"Does `this.tail` stay valid on `LinkedList` when `length % k === 0`?"**
   - **Important detail in `index.ts`:** When there are trailing `< k` nodes (like `70` in `[10..70]` with `k = 2`), `this.tail` remains valid because the last node didn't move. However, when `length` is an exact multiple of `k` (e.g., `[10, 20, 30, 40]` with `k = 2` → `20 -> 10 -> 40 -> 30`), `this.tail` still points to `40` unless explicitly updated (`if (prevGroupTail !== null && prevGroupTail.next === null) this.tail = prevGroupTail;`). Mentioning and guarding `this.tail` shows strong production awareness when maintaining a `LinkedList` wrapper class.
3. **"How do you eliminate the `if (prevGroupTail === null)` branch?"**
   - **Dummy Node pattern:** Create `const dummy = new ListNode(0); dummy.next = this.head;`, initialize `prevGroupTail = dummy`, and finish with `this.head = dummy.next`. Group 1 uses the exact same `prevGroupTail.next = node` path as every subsequent group.
4. **"What if the interviewer asks to reverse the final leftover `< k` nodes too?"**
   - After the main `while` loop, if `head !== null` (there is a leftover chunk of size `< k`), call `reverse(head)` once more and attach it via `prevGroupTail.next` (or `newNode` if `prevGroupTail === null`).

---

> **See also:** [`reverse-k-node-visualizer.html`](./reverse-k-node-visualizer.html) | [`reverse-between-approach.md`](../reverse-between/reverse-between-approach.md) | [`recursive-reversal-approach.md`](../recursive/recursive-reversal-approach.md) | [`reverse-variations.md`](../reverse-variations.md)

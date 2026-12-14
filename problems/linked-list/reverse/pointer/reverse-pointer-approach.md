# Linked List Reversal (`reverse()`) — Tier-1 Interview Explanation Guide

This note maps directly to `reverse()` in [`reversePointer.ts`](./reversePointer.ts) (and [`linkedList.ts`](../../crud/linkedList.ts)) and gives you a clear, structured way to explain it in Tier-1 (Google, Meta, Amazon, etc.) coding interviews.

---

## 1. 30-Second Opening Pitch

> "To reverse a singly linked list in-place, I maintain three pointers—`prev`, `curr`, and `next`—and flip each node's `next` pointer to point backward as I walk the list once. Before starting the loop, I set `this.tail = this.head` because the original head becomes the new tail, and when the loop finishes, `prev` points to the new head. This runs in **O(n) time** and **O(1) auxiliary space**."

---

## 2. Step-by-Step Walkthrough of Your Current Logic

### Step 1: Edge-Case Guards (Say these _before_ coding—interviewers love this)

```ts
if (!this.head || !this.tail) return;
if (this.head === this.tail) return;
```

- **Empty list (`size === 0`)**: `!this.head || !this.tail` returns early—nothing to reverse.
- **Single-node list (`size === 1`)**: `this.head === this.tail` returns early—a 1-node list is already reversed, and its `next` is already `null`.

### Step 2: Watch Out for the `this.size === 2` Value-Swap Branch

In your current code:

```ts
if (this.size === 2) {
  let value = this.head.value;
  this.head.value = this.tail.value;
  this.tail.value = value;
}
```

**How to address this in an interview (important catch!):**

1. **`readonly` / Immutability violation**: `ListNode.value` is declared `readonly`, so reassigning `this.head.value` causes a TypeScript compile error (`TS2540`).
2. **Value swapping vs. pointer rewiring**: Tier-1 interviewers specifically want **node/pointer manipulation**, not value swapping—because in real systems node payloads may be large, immutable, or externally referenced.
3. **You don't need this special case**: Your `else` loop already handles `size === 2` cleanly in `O(1)` space by flipping the pointers. Mentioning _"I can drop the 2-node special case because the general 3-pointer loop handles 2 nodes identically"_ shows clean engineering judgment.

### Step 3: In-Place 3-Pointer Reversal (`else` block)

```ts
let curr: ListNode<T> | null = this.head;
this.tail = this.head;
let prev: ListNode<T> | null = null;

while (curr !== null) {
  const next: ListNode<T> | null = curr.next; // 1. Save remaining list
  curr.next = prev; // 2. Reverse the link
  prev = curr; // 3. Move prev forward
  curr = next; // 4. Move curr forward
}
this.head = prev; // 5. Update head to old tail
```

Explain the **4 invariants** clearly as you write them:

1. **Why `this.tail = this.head` first?** Once we traverse, `this.head` moves to the end. Saving it as `this.tail` up front preserves our `O(1)` `append()` invariant.
2. **Why `prev` starts at `null`?** On the very first iteration (`curr === oldHead`), `curr.next = prev` sets `oldHead.next = null`. That automatically terminates the new tail—forgetting this creates a cycle (`10 <-> 20`) and infinite loops in `toArray()` / `print()`.
3. **Why save `next = curr.next` before `curr.next = prev`?** Overwriting `curr.next` severs the link to the rest of the list; storing `next` preserves it. (In strict TypeScript, annotating `const next: ListNode<T> | null = curr.next` also avoids `TS7022` circular type inference.)
4. **Why `this.head = prev` at the end?** The loop stops when `curr === null`, which means `prev` is sitting on the last non-null node—the original `tail`, now the new `head`.

---

## 3. Dry-Run Trace (Use This on the Whiteboard)

Input: `head -> [10] -> [20] -> [30] -> null` (`tail = [30]`)

- **Init**: `tail = [10]`, `prev = null`, `curr = [10]`

| Iteration | `next` | `curr.next = prev` (link flipped) | `prev` after | `curr` after       |
| --------- | ------ | --------------------------------- | ------------ | ------------------ |
| **1**     | `[20]` | `[10] -> null`                    | `[10]`       | `[20]`             |
| **2**     | `[30]` | `[20] -> [10] -> null`            | `[20]`       | `[30]`             |
| **3**     | `null` | `[30] -> [20] -> [10] -> null`    | `[30]`       | `null` (loop ends) |

- **Finish**: `this.head = prev` (`[30]`).
- **Result**: `head -> [30] -> [20] -> [10] -> null`, `tail = [10]`, `tail.next = null`.

_(Notice that for a 2-node list `[10] -> [20] -> null`, it stops cleanly after Iteration 2 with `head = [20]`, `tail = [10]`, `tail.next = null`.)_

---

## 4. Complexity Analysis

- **Time Complexity: `O(n)`** — Each of the `n` nodes is visited once, doing `O(1)` pointer reassignments per node.
- **Space Complexity: `O(1)`** — Only three pointer references (`prev`, `curr`, `next`) regardless of list length.

---

## 5. Common Tier-1 Follow-Up Questions

1. **Why iterative instead of recursive?**
   - Iterative uses **`O(1)` space**. Recursive reversal uses **`O(n)` call-stack space**, which can cause a stack overflow on large lists (e.g., `10^5` nodes).
2. **What breaks if `tail` isn't updated?**
   - Future `append()` calls rely on `this.tail` for `O(1)` insertion. If `tail` still points to the old end (now the head), `append()` attaches nodes to the wrong place and breaks the list.
3. **Why not just swap values instead of pointers?**
   - Swapping values fails if `value` is `readonly`/immutable, is expensive for large objects, and breaks callers holding direct node references expecting a node to keep its identity.
4. **What problems build directly on this pattern?**
   - _Reverse Linked List II_ (reverse nodes between indices `left` and `right`)
   - _Reverse Nodes in k-Group_
   - _Palindrome Linked List_ (find middle with slow/fast pointers + reverse second half in-place + compare)
   - _Reorder List_ (`L0 -> Ln -> L1 -> Ln-1 ...`)

---

> **Next:** Once you can explain this pointer approach cold, review [reverse-variations.md](../reverse-variations.md) for Tier-1 follow-ups (Recursive Reversal, Reverse Between `left`–`right`, and Reverse in $k$-Group).

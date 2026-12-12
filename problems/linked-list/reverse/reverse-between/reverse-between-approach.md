# Reverse Linked List II (`reverseInBetween(left, right)`) — Tier-1 Interview Guide

This note maps directly to `reverseInBetween(left, right)` in [`index.ts`](./index.ts) (verified in [`index.test.ts`](./index.test.ts)). Step through all three phases live in [`reverse-between-visualizer.html`](./reverse-between-visualizer.html).

---

## 1. 30-Second Opening Pitch

> "To reverse only positions `left` through `right` in **O(n) time** and **O(1) extra space**, I break the problem into three clean phases: first, I walk once to locate the four boundary pointers—`leftPreviousNode`, `leftNode`, `right`, and `rightNextNode`—and temporarily sever the sublist at `right`; second, I run the standard 3-pointer in-place reversal on that isolated segment; third, I stitch the prefix and suffix back together, updating `this.head` if `left === 1` and `this.tail` if `right === this.length`."

---

## 2. Walkthrough of Your Current Code (3 Phases)

### Guards (Always state these before coding)
```ts
if (this.head === null) return;
if (this.head.next === null) return;
if (left < 1 || right > this.length || left >= right) return;
```
- Empty or single-node lists have nothing to reverse.
- Out-of-bounds or `left >= right` exits immediately before modifying any `.next` pointer (preventing accidental truncation if `right < left`).

### Phase 1: Isolate `[left .. right]` and Capture 4 Boundary Pointers
```ts
let leftPreviousNode: ListNode<T> | null = null;
let rightNextNode: ListNode<T> | null = null;
let leftNode: ListNode<T> | null = null;

let curr: ListNode<T> | null = this.head;
let i = 1;
let prev: ListNode<T> | null = null;

while (curr !== null) {
    if (left === i) {
        leftPreviousNode = prev;
        leftNode = curr;
    }
    if (right === i) {
        rightNextNode = curr.next;
        curr.next = null; // isolate sublist so Phase 2 stops cleanly at null
        break;
    }
    i++;
    prev = curr;
    curr = curr.next;
}
```
Why cutting `curr.next = null` at `right` is smart:
- It turns `[left .. right]` into a standalone linked list ending in `null`, so Phase 2 can reuse the exact standard `while (curr !== null)` reversal loop with zero extra counter logic!

### Phase 2: Reverse the Isolated Sublist
```ts
prev = null;
const tail: ListNode<T> | null = leftNode; // leftNode becomes the end of the reversed segment
curr = leftNode;
while (curr !== null) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
}
```
- When the loop finishes:
  - **`prev`** is the **new front** of the reversed sublist (originally position `right`).
  - **`tail`** (`leftNode`) is the **new end** of the reversed sublist (originally position `left`).

### Phase 3: Re-Stitch Prefix, Suffix, `head`, and `tail`
```ts
if (tail !== null) {
    tail.next = rightNextNode;
    if (rightNextNode === null) {
        this.tail = tail;       // reversed all the way to the end
    }
}

if (leftPreviousNode !== null) {
    leftPreviousNode.next = prev;
} else {
    this.head = prev;           // left === 1, so head moved to prev
}
```
Explain both boundary updates clearly in an interview:
1. **`left === 1` (`leftPreviousNode === null`)**: There is no node before position `1`, so `this.head` must move to `prev`.
2. **`right === this.length` (`rightNextNode === null`)**: We reversed up to the end of the list, so `this.tail` must move to `tail` (`leftNode`) so future `append()` calls stay `O(1)` and valid.

---

## 3. Dry-Run Trace (`[10, 20, 30, 40, 50, 60]`, `left = 2, right = 5`)

1. **Phase 1 (Isolate):**
   - `i = 2`: `leftPreviousNode = 10`, `leftNode = 20`
   - `i = 5`: `rightNextNode = 60`, set `50.next = null` and `break`
   - Isolated sublist: `20 -> 30 -> 40 -> 50 -> null`
2. **Phase 2 (Reverse):**
   - `tail = 20`, reverse `20..50` → `prev = 50` (`50 -> 40 -> 30 -> 20 -> null`)
3. **Phase 3 (Stitch):**
   - `tail.next = rightNextNode` → `20.next = 60`
   - `leftPreviousNode.next = prev` → `10.next = 50`
   - Final list: `10 -> 50 -> 40 -> 30 -> 20 -> 60 -> null`

---

## 4. Complexity Analysis

- **Time Complexity: `O(n)`** — Walks up to position `right` once to isolate (`<= n` steps), then walks `right - left + 1` nodes once to reverse (`<= n` steps). Total work is strictly linear (`<= 2n`, `O(n)`).
- **Space Complexity: `O(1)`** — Only a fixed number of pointer variables (`leftPreviousNode`, `leftNode`, `rightNextNode`, `prev`, `curr`, `next`, `tail`).

---

## 5. Tier-1 Interview Follow-Ups (What Senior Interviewers Ask Next)

1. **"Can you avoid the `if (leftPreviousNode !== null) ... else this.head = prev` special case?"**
   - **Yes — Dummy Node pattern:** Create `const dummy = new ListNode(0); dummy.next = this.head;`, walk `leftPreviousNode` starting from `dummy` (`left - 1` steps), and at the end set `this.head = dummy.next`. Even when `left === 1`, `leftPreviousNode` is `dummy` (non-null), eliminating the `head` branch completely.
2. **"Can you do it in a single pass without cutting at `right` first?"**
   - **Yes — Front-Insertion (1-Loop) pattern:** Once `prev` sits right before `left` and `curr` sits at `leftNode`, repeat `right - left` times: pluck `next = curr.next` and splice it right after `prev` (`curr.next = next.next; next.next = prev.next; prev.next = next;`). Both approaches are `O(n)` time and `O(1)` space; your cut-and-reverse approach is often easier to verify bug-free under pressure because it reuses standard list reversal verbatim.
3. **"What if `this.length` wasn't stored on the class (like standard LeetCode `ListNode` input)?"**
   - You can't check `right > this.length` upfront, so after the first loop check `if (leftNode === null || rightNextNode === undefined)` (or track a `foundRight` boolean) before reversing, so invalid bounds return cleanly without mutating the list.

---

> **See also:** [`reverse-between-visualizer.html`](./reverse-between-visualizer.html) | [`reverse-pointer-approach.md`](../reverse/pointer/reverse-pointer-approach.md) | [`reverse-variations.md`](../reverse/reverse-variations.md)

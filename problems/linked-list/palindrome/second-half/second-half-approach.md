# Palindrome Linked List (Second-Half Reversal) — Tier-1 Interview Guide (`O(1)` Space)

This note maps directly to `isPalindrome()` in [`index.ts`](./index.ts) (and [`index.js`](./index.js)). Step through all 3 phases live in [`second-half-visualizer.html`](./second-half-visualizer.html).

---

## 1. 30-Second Opening Pitch (The Optimal Tier-1 Answer)

> "To check a palindrome in **O(n) time** and **O(1) extra space**, I split the problem into three steps: first, I find the middle using slow and fast pointers; second, I reverse the second half in-place using the 3-pointer reversal pattern; third, I compare the first half and the reversed second half node by node. *(Optionally, I can reverse the second half once more before returning so the caller's list stays intact.)*"

---

## 2. Walkthrough of Your Current Code (3 Phases)

### Phase 1: Find the Middle (`slow` & `fast` pointers)
```ts
if (this.head === null) return false;
let slow: ListNode<T> | null = this.head;
let fast: ListNode<T> | null = this.head;
while (slow !== null && fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
}
```
- `fast` moves 2 steps for every 1 step of `slow`.
- **Odd length (`10 -> 20 -> 30 -> 20 -> 10`)**: `fast` hits the tail (`10`), `slow` stops at the exact middle (`30`).
- **Even length (`10 -> 20 -> 20 -> 10`)**: `fast` hits `null`, `slow` stops at the start of the second half (second `20`).
- **TypeScript note on your `index.ts` line 46**: Writing `slow = slow?.next;` causes `TS2322` under `strict: true` because optional chaining can evaluate to `undefined`. Checking `slow !== null` in the `while` condition and writing `slow = slow.next;` satisfies strict TypeScript cleanly.

### Phase 2: Reverse the Second Half In-Place
```ts
let prev: ListNode<T> | null = null;
let curr: ListNode<T> | null = slow;
while (curr !== null) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
}
```
- Runs the exact iterative 3-pointer reversal from `slow` to the end.
- When done, `prev` points to the **head of the reversed second half** (the original tail), and `slow.next` is `null`.

### Phase 3: Compare Left Half vs. Reversed Right Half
```ts
let left: ListNode<T> | null = this.head;
let right: ListNode<T> | null = prev;
while (right !== null && left !== null) {
    if (right.value !== left.value) {
        return false;
    }
    left = left.next;
    right = right.next;
}
return true;
```
- Walks `left` from `head` and `right` from `prev`.
- Notice why `while (right !== null)` works cleanly for both odd and even lengths:
  - **Odd `[10, 20, 30, 20, 10]`**: `left` walks `10 -> 20 -> 30 -> null`, `right` walks `10 -> 20 -> 30 -> null`. Both finish together.
  - **Even `[10, 20, 20, 10]`**: `left` still has `10 -> 20 -> 20 -> null`, while `right` has `10 -> 20 -> null`. `right` reaches `null` after 2 comparisons and stops at the right time!

---

## 3. Complexity Analysis

- **Time Complexity: `O(n)`** — `n/2` steps to find the middle + `n/2` steps to reverse + `n/2` steps to compare.
- **Space Complexity: `O(1)`** — Only a fixed set of pointers (`slow`, `fast`, `prev`, `curr`, `next`, `left`, `right`).

---

## 4. Common Tier-1 Follow-Up Questions (Read These Before Interviews!)

1. **"Does your solution mutate the input linked list?"**
   - **Yes** — `curr.next = prev` reverses the second half in-place. In a Tier-1 interview, proactively mention: *"In production, if the caller expects the list to stay unchanged, I save `const secondHalfHead = prev;` and call `reverse(secondHalfHead)` again right before returning `true` or `false`."* (Still `O(n)` time and `O(1)` space!)
2. **"What should `isPalindrome()` return for an empty list `head === null`?"**
   - Your code currently returns `false` (`if (this.head === null) return false;`), whereas LeetCode 234 / your `array-two-pointer` and `stack` implementations return `true` for an empty list. Clarify this edge case up front with your interviewer!
3. **"Why is `while (right !== null)` safe even though the first half isn't explicitly severed from `slow`?"**
   - Because `slow.next` becomes `null` during Phase 2, `right` is guaranteed to be length `⌊n/2⌋` (even) or `⌈n/2⌉` (odd), so `right` always terminates at `null` without walking past the midpoint.

---

> **Explore the other palindrome approaches:**
> - Visualizer: [`second-half-visualizer.html`](./second-half-visualizer.html)
> - Array + Two Pointers (`O(n)` space): [`array-two-pointer-approach.md`](../array-two-pointer/array-two-pointer-approach.md)
> - Stack (`O(n)` space): [`stack-approach.md`](../stack/stack-approach.md)
> - Recursion (`O(n)` call stack): [`recursion-approach.md`](../recursion/recursion-approach.md)

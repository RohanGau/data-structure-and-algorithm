# Palindrome Linked List (Stack) — Tier-1 Interview Guide

This note maps directly to `isPalindrome()` in [`index.ts`](./index.ts) (and [`index.js`](./index.js)). Step through it live in [`stack-visualizer.html`](./stack-visualizer.html).

---

## 1. 30-Second Opening Pitch

> "Since a palindrome reads the same forward and backward, a LIFO stack naturally reverses the traversal order. I walk the list once pushing every value onto a stack, then walk the list a second time from `head` while popping from the stack. Every popped element corresponds to the mirrored node from the tail. This takes **O(n) time** and **O(n) space** without mutating the linked list."

---

## 2. Walkthrough of Your Current Code

```ts
isPalindrome(): boolean {
    const values: T[] = [];
    let curr: ListNode<T> | null = this.head;
    while (curr !== null) {
        values.push(curr.value);
        curr = curr.next;
    }
    curr = this.head;
    while (curr !== null) {
        if (curr.value !== values.pop()) {
            return false;
        }
        curr = curr.next;
    }

    return true;
}
```

1. **Pass 1 — Push all values (`O(n)`)**: Traverse from `this.head` and push each `curr.value` onto `values`. The top of the stack (`values[values.length - 1]`) is now the tail value.`
2. **Pass 2 — Compare from head while popping**: Reset `curr = this.head`. On each node, `values.pop()` gives the corresponding element from the back. Any mismatch exits early with `false`.
3. **Return `true`**: When `curr` reaches `null`, every node matched its mirror.

---

## 3. Dry-Run Trace

Input: `10 -> 20 -> 30 -> 20 -> 10 -> null`

1. **Pass 1 (Push)**: Stack (bottom → top) = `[10, 20, 30, 20, 10]`
2. **Pass 2 (Pop & Compare)**:
   - `curr = 10`, `pop() -> 10` (match)
   - `curr = 20`, `pop() -> 20` (match)
   - `curr = 30`, `pop() -> 30` (match)
   - `curr = 20`, `pop() -> 20` (match)
   - `curr = 10`, `pop() -> 10` (match)
   - `curr = null` → return **`true`**

---

## 4. Complexity & Tier-1 Follow-Ups

- **Time Complexity: `O(n)`** — Two linear passes (`n` pushes + up to `n` pops).
- **Space Complexity: `O(n)`** — Stack holds `n` values.
- **Optimization interviewers sometimes ask:**
  - _Can we cut comparisons and stack size in half?_ Yes: run slow/fast pointers to find the midpoint, push only the **first half** onto the stack, then compare against the **second half** (still `O(n)` space, `n/2` items).
  - _How does this compare to Array + Two Pointers?_ Both are `O(n)` time and `O(n)` space and non-mutating. Array + Two Pointers only compares `n/2` pairs after copying, whereas Stack compares all `n` (unless combined with slow/fast).
  - _How to achieve `O(1)` space?_ Reverse the second half in-place — see [`second-half-approach.md`](../second-half/second-half-approach.md).

---

> **Explore the other palindrome approaches:**
>
> - Visualizer: [`stack-visualizer.html`](./stack-visualizer.html)
> - Array + Two Pointers (`O(n)` space): [`array-two-pointer-approach.md`](../array-two-pointer/array-two-pointer-approach.md)
> - Recursion (`O(n)` call stack): [`recursion-approach.md`](../recursion/recursion-approach.md)
> - Second-Half Reversal (`O(1)` space optimal): [`second-half-approach.md`](../second-half/second-half-approach.md)

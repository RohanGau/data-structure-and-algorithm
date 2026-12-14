# Palindrome Linked List (Array + Two Pointers) — Tier-1 Interview Guide

This note maps directly to `isPalindrome()` in [`index.ts`](./index.ts) (and [`index.js`](./index.js)). Step through it live in [`array-two-pointer-visualizer.html`](./array-two-pointer-visualizer.html).

---

## 1. 30-Second Opening Pitch

> "A singly linked list doesn't support `O(1)` backward traversal or random indexing. The simplest baseline is to copy the node values into an array in one pass, then run two pointers—`left` from the start and `right` from the end—moving inward while comparing values. This runs in **O(n) time** and **O(n) space**, leaves the input list completely untouched, and gives us a clean baseline before optimizing space to `O(1)`."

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

    let left = 0;
    let right = values.length - 1;
    while (left < right) {
        if (values[left] !== values[right]) {
            return false;
        }
        left++;
        right--;
    }
    return true;
}
```

1. **Pass 1 — Copy into array (`O(n)`)**: Traverse from `this.head` to `null` and push each `curr.value` into `values`.
2. **Pass 2 — Converging two pointers (`O(n/2)`)**: Initialize `left = 0` and `right = values.length - 1`. While `left < right`, if `values[left] !== values[right]`, return `false` immediately (early exit).
3. **Return `true`**: If all mirrored pairs match, the list is a palindrome.

---

## 3. Dry-Run Trace

Input: `10 -> 20 -> 30 -> 20 -> 10 -> null`

1. **Pass 1**: `values = [10, 20, 30, 20, 10]`
2. **Pass 2**:
   - `left = 0, right = 4`: `10 === 10` → match, move inward
   - `left = 1, right = 3`: `20 === 20` → match, move inward
   - `left = 2, right = 2`: `left < right` is `false` → loop stops → return **`true`**

---

## 4. Complexity & Interview Trade-Offs

- **Time Complexity: `O(n)`** — `n` pushes + at most `n / 2` comparisons.
- **Space Complexity: `O(n)`** — `values` stores a copy of all `n` elements.
- **Why interviewers ask this first, then push further:**
  - _Pros:_ Zero mutation of the original linked list, trivial to get bug-free, handles empty (`[]` → `true`) and 1-node (`[10]` → `true`) lists naturally.
  - _Cons:_ Uses `O(n)` extra memory. Tier-1 interviewers will immediately ask: _"Can you do this in `O(1)` extra space?"_ → Pivot to [`second-half-approach.md`](../second-half/second-half-approach.md).

---

> **Explore the other palindrome approaches:**
>
> - Visualizer: [`array-two-pointer-visualizer.html`](./array-two-pointer-visualizer.html)
> - Stack (`O(n)` space): [`stack-approach.md`](../stack/stack-approach.md)
> - Recursion (`O(n)` call stack): [`recursion-approach.md`](../recursion/recursion-approach.md)
> - Second-Half Reversal (`O(1)` space optimal): [`second-half-approach.md`](../second-half/second-half-approach.md)

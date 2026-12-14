# Palindrome Linked List (Recursive Call Stack) — Tier-1 Interview Guide

This note documents the recursive approach for [`index.ts`](./index.ts) (implemented in [`index.js`](./index.js)). Step through the call stack and `front` pointer live in [`recursion-visualizer.html`](./recursion-visualizer.html).

---

## 1. 30-Second Opening Pitch

> "A singly linked list only has `.next` pointers, so we can't walk backward directly. By recursing all the way to `null` first, the **call stack gives us backward order on unwind** (`curr` visits tail → head), while a closure/outer pointer `front` starts at `head` and steps forward (`front = front.next`) each time a frame returns. Comparing `front.value === curr.value` on every unwind checks mirrored pairs in **O(n) time** and **O(n) call-stack space** without mutating any `.next` links."

---

## 2. Implementation & Line-by-Line Walkthrough

```ts
isPalindrome(): boolean {
    let front: ListNode<T> | null = this.head;

    const check = (curr: ListNode<T> | null): boolean => {
        if (curr === null) return true;            // 1. Base case: past tail
        if (!check(curr.next)) return false;       // 2. Recurse to end; bubble failure up
        if (!front || front.value !== curr.value) {
            return false;                          // 3. Compare front vs back on unwind
        }
        front = front.next;                        // 4. Advance front inward
        return true;
    };

    return check(this.head);
}
```

How the two pointers meet in the middle:

1. **Descent (`check(curr.next)`)**: Recursion dives down to `curr === null` without comparing anything yet.
2. **Base case (`curr === null`)**: Returns `true`.
3. **Unwind (`curr` moves backward, `front` moves forward)**:
   - Deepest frame (`curr = tail`) compares `front` (`head`) with `tail`, then advances `front = front.next`.
   - Next frame up (`curr = second-to-last`) compares the updated `front` (`head.next`) with `second-to-last`, and so on.
4. **Short-circuiting (`if (!check(curr.next)) return false;`)**: As soon as any outer pair mismatches, every frame above immediately returns `false` without doing wasted comparisons.

---

## 3. Dry-Run Trace

Input: `10 -> 20 -> 30 -> 20 -> 10 -> null` (`front` starts at index `0` = `10`)

- **Going down:** `check(10) -> check(20) -> check(30) -> check(20) -> check(10) -> check(null) => true`
- **Coming back up (unwind):**
  1. Frame `curr = [4] (10)`: `front` is `[0] (10)` → match! `front` advances to `[1] (20)`, returns `true`.
  2. Frame `curr = [3] (20)`: `front` is `[1] (20)` → match! `front` advances to `[2] (30)`, returns `true`.
  3. Frame `curr = [2] (30)`: `front` is `[2] (30)` → match! `front` advances to `[3] (20)`, returns `true`.
  4. Frame `curr = [1] (20)`: `front` is `[3] (20)` → match! `front` advances to `[4] (10)`, returns `true`.
  5. Frame `curr = [0] (10)`: `front` is `[4] (10)` → match! `front` advances to `null`, returns **`true`**.

---

## 4. Complexity & Tier-1 Follow-Ups

- **Time Complexity: `O(n)`** — Each node is visited once on descent and once on unwind.
- **Space Complexity: `O(n)`** — `n + 1` frames on the call stack.
- **Why interviewers ask this:**
  - Tests your grasp of **implicit reverse iteration via the call stack** and maintaining shared state (`front`) across stack unwinding.
  - **Production trade-off**: Even though it doesn't allocate an explicit array/stack, the `O(n)` call stack can overflow on large lists (`10^5` nodes). Point out that **Second-Half Reversal** ([`second-half-approach.md`](../second-half/second-half-approach.md)) is the optimal `O(1)` space solution.
  - **Micro-optimization**: You could stop checking once `front === curr` or `front.next === curr`, though in Big-O it's still `O(n)` time and `O(n)` stack space (because recursion already went to the tail).

---

> **Explore the other palindrome approaches:**
>
> - Visualizer: [`recursion-visualizer.html`](./recursion-visualizer.html)
> - Array + Two Pointers (`O(n)` space): [`array-two-pointer-approach.md`](../array-two-pointer/array-two-pointer-approach.md)
> - Stack (`O(n)` space): [`stack-approach.md`](../stack/stack-approach.md)
> - Second-Half Reversal (`O(1)` space optimal): [`second-half-approach.md`](../second-half/second-half-approach.md)

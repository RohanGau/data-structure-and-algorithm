# Tail-Recursive Linked List Reversal — Tier-1 Interview Guide & Workflow Comparison

This note documents `tailRecursiveReverse()` in [`recursiveReversal.ts`](./recursiveReversal.ts) (and [`recursiveReversal.js`](./recursiveReversal.js)). Step through it live in [`tail-recursive-visualizer.html`](./tail-recursive-visualizer.html) and compare it side-by-side with [`recursive-reversal-approach.md`](./recursive-reversal-approach.md).

---

## 1. 30-Second Opening Pitch

> "In tail-recursive reversal, instead of waiting for the call stack to unwind before flipping pointers, I carry an accumulator `prev` down with each recursive call. At each node, I save `next = curr.next`, flip `curr.next = prev` immediately on the way **down**, and recurse on `(next, curr)`. Because nothing remains to be done after the recursive call returns, the base case `curr === null` simply returns `prev`—the new head—straight back up."

---

## 2. Your `tailRecursiveReverse()` Code, Line by Line

```ts
tailRecursiveReverse(
    curr: ListNode<T> | null = this.head,
    prev: ListNode<T> | null = null
): ListNode<T> | null {
    if (curr === null) {
        return prev;                                // 1. Base case: prev is the new head
    }

    const next = curr.next;                         // 2. Save rest of the list
    curr.next = prev;                               // 3. Flip link BEFORE recursing
    return this.tailRecursiveReverse(next, curr);   // 4. Tail call (last operation)
}
```

How to call it on the `LinkedList` class (same wrapper pattern as `reverse()`):

```ts
this.tail = this.head; // old head becomes new tail
this.head = this.tailRecursiveReverse(this.head); // returned prev = new head
```

Explain the key invariants:

1. **`prev` starts as `null`**: On the very first call (`curr === oldHead`), `curr.next = prev` sets `oldHead.next = null`. That terminates the new tail immediately—no separate cut step is needed later.
2. **Work happens _before_ the recursive call**: Unlike `recursiveReverse()`, where links flip on the way back up, here `curr.next = prev` happens **going down**.
3. **Tail position**: `return this.tailRecursiveReverse(next, curr)` is the **final action** of the function—there is no `node.next.next = node` or post-call cleanup waiting on the stack frame.
4. **Base case `curr === null` returns `prev`**: When `curr` walks past the last node, `prev` sits on that last node, which is the new `head`.

---

## 3. Why We Use Tail Recursion & How Its Workflow Differs

Interviewers love asking **"Why are there two recursive ways to reverse a linked list, and how do they differ?"**

| Aspect                          | Post-Order (`recursiveReverse`)                                | Tail-Recursive (`tailRecursiveReverse`)                       |
| ------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------- |
| **Parameters**                  | `(node)` only                                                  | `(curr, prev)` — carries accumulator state                    |
| **When links flip**             | **On the way UP** (after returning from base case)             | **On the way DOWN** (before making the next call)             |
| **Base case**                   | `node === null \|\| node.next === null` (stops _at_ last node) | `curr === null` (stops _past_ last node, returns `prev`)      |
| **Work after recursive call**   | `node.next.next = node; node.next = null;`                     | **None** — just `return` the result                           |
| **Temporary cycle?**            | Yes, briefly (`node <-> node.next`) until `node.next = null`   | **Never** — every flipped link points strictly backward       |
| **What it mirrors**             | Divide-and-conquer / tree post-order traversal                 | **Iterative 3-pointer `while` loop** (`prev`, `curr`, `next`) |
| **Space with TCO**              | `O(n)` (cannot be tail-call optimized)                         | **`O(1)`** in languages/engines with Tail Call Optimization   |
| **Space in Node / Chrome (V8)** | `O(n)` call stack                                              | `O(n)` call stack (V8 does not perform TCO)                   |

### Why learn & use `tailRecursiveReverse`?

1. **Direct bridge between recursion and `O(1)` iteration**: Notice how `(next, curr)` in `tailRecursiveReverse(next, curr)` is an exact 1-to-1 translation of `prev = curr; curr = next;` inside the `while` loop of [`reversePointer.ts`](../pointer/reversePointer.ts). Showing this proves to Tier-1 interviewers that you understand state machines and loop-to-tail-recursion equivalence.
2. **Enables Tail Call Optimization (TCO)**: Because no local state (`node`) is needed after the recursive call returns, compilers/runtimes with TCO (Scheme, Haskell, C++/Rust with `-O2`, Safari/JavaScriptCore in `'use strict'`) overwrite the current stack frame instead of pushing a new one—turning `O(n)` stack space into **`O(1)` space**.
3. **Important JS / V8 caveat (say this unprompted!)**: Even though ES2015 specified Proper Tail Calls, **V8 (Node.js & Chrome) and SpiderMonkey (Firefox) do not implement TCO**. So in Node/Chrome, `tailRecursiveReverse` still uses `O(n)` stack frames and hits stack overflow around ~10k nodes—making the iterative pointer loop the production winner in JS.

---

## 4. Dry-Run Trace (Whiteboard View)

Input: `head -> [10] -> [20] -> [30] -> null` (`this.tail = [10]` saved up front)

| Call                | `curr` | `prev` | `next` | Link change (`curr.next = prev`)    | Next call           |
| ------------------- | ------ | ------ | ------ | ----------------------------------- | ------------------- |
| `tailRev(10, null)` | `10`   | `null` | `20`   | `10 -> null`                        | `tailRev(20, 10)`   |
| `tailRev(20, 10)`   | `20`   | `10`   | `30`   | `20 -> 10 -> null`                  | `tailRev(30, 20)`   |
| `tailRev(30, 20)`   | `30`   | `20`   | `null` | `30 -> 20 -> 10 -> null`            | `tailRev(null, 30)` |
| `tailRev(null, 30)` | `null` | `30`   | —      | **Base case! Return `prev` (`30`)** | unwinds with `30`   |

- Notice that by the time the base case is reached, **the entire list is already reversed** (`30 -> 20 -> 10 -> null`)!
- On the return trip, frames simply pass `30` back up untouched without modifying any pointers.

---

## 5. Common Mistakes to Call Out

- **Passing arguments in the wrong order**: Calling `tailRecursiveReverse(curr, next)` instead of `tailRecursiveReverse(next, curr)` breaks the traversal—remember the signature is `(curr, prev)`, so the new `curr` is `next` and the new `prev` is `curr`.
- **Overwriting `curr.next` before saving `next`**: Always do `const next = curr.next` before `curr.next = prev`, otherwise you lose the rest of the list.
- **Returning `curr` in the base case**: When `curr === null`, returning `curr` returns `null`! You must return **`prev`**.
- **Forgetting `this.tail = this.head` before calling**: `tailRecursiveReverse` returns the new `head`, so `this.tail` must be updated to the original `head` beforehand.

---

> **Explore the full set:**
>
> - Visualizer for this workflow: [`tail-recursive-visualizer.html`](./tail-recursive-visualizer.html)
> - Post-order recursion guide & visualizer: [`recursive-reversal-approach.md`](./recursive-reversal-approach.md) | [`recursive-reversal-visualizer.html`](./recursive-reversal-visualizer.html)
> - Iterative `O(1)` pointer guide: [`reverse-pointer-approach.md`](../pointer/reverse-pointer-approach.md)

# Recursive Linked List Reversal — Tier-1 Interview Explanation Guide

This note maps to `recursiveReverse()` in [`recursiveReversal.ts`](./recursiveReversal.ts). Step through it live in [`recursive-reversal-visualizer.html`](./recursive-reversal-visualizer.html) (it shows the call stack, the pointer changes, and the highlighted line of code at each step).

---

## 1. 30-Second Opening Pitch

> "To reverse a singly linked list recursively, I trust the recursion to reverse everything **after** the current node and return the new head. Then I fix up just one link: the node after me must point back to me (`node.next.next = node`), and I cut my own forward pointer (`node.next = null`) so I become the tail. The base case is the last node, which is returned as-is and becomes the new head. This runs in **O(n) time** and **O(n) space** for the call stack."

---

## 2. The Recursive Leap of Faith

The way to think about it, and what interviewers want to hear:

1. **Assume** `recursiveReverse(node.next)` already works: it reverses the sub-list starting at `node.next` and returns its new head.
2. After that call, `node.next` still points at the node that is now the **tail** of the reversed sub-list.
3. So the only job left at this level is to attach `node` to the end of that reversed sub-list:
   ```
   before:  node -> [A -> B -> C]        (A, B, C already reversed: C -> B -> A -> null)
   fix:     node.next.next = node        (A.next = node)
   cut:     node.next = null             (node is the new tail)
   after:   C -> B -> A -> node -> null
   ```
4. Return the head of the reversed list (`newHead`), which never changes as the recursion unwinds. It is always the original last node.

---

## 3. What Went Wrong in the First Attempt (Say This If You Debug Live)

The first version of the code had four bugs. They are a good checklist for any recursive linked-list problem.

```ts
recursiveReverse(node: ListNode<T> | null = this.head) {
    if(node === null || node.next !== null) {   // (1)
        return;                                 // (2)
    };
    let newHead: ListNode<T> = this.recursiveReverse(node?.next);
    newHead.next = node;                        // (3)
    node.next = null;
    return;                                     // (2)
}
```

| #   | Bug                                             | Why it breaks                                                                                                                                       | Fix                                                                                            |
| --- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Inverted base case: `node.next !== null`        | Returns on every node that **has** a next. On `10 -> 20 -> ...` the first call returns immediately and nothing is reversed.                         | `node.next === null` (stop at the **last** node)                                               |
| 2   | Returns `void` but is assigned to `ListNode<T>` | The new head can never travel back up the call stack. TypeScript flags the assignment too.                                                          | Return type `ListNode<T> \| null`, and `return node` / `return newHead`                        |
| 3   | `newHead.next = node`                           | `newHead` is the old **tail** and it never changes. This keeps rewriting the same node instead of flipping the link between `node` and `node.next`. | `node.next.next = node`                                                                        |
| 4   | `head` / `tail` never updated                   | Even with correct links, `this.head` still points at the old head, which is now the last node, so `print()` shows only `10`.                        | Wrapper `reverse()` sets `this.tail = this.head` and `this.head = recursiveReverse(this.head)` |

---

## 4. Corrected Code, Line by Line

```ts
recursiveReverse(node: ListNode<T> | null = this.head): ListNode<T> | null {
    if (node === null || node.next === null) return node;  // base case

    const newHead = this.recursiveReverse(node.next);       // reverse the rest
    node.next.next = node;                                  // flip one link
    node.next = null;                                       // become the tail
    return newHead;                                         // pass new head up
}

reverse(): void {
    this.tail = this.head;                                  // old head = new tail
    this.head = this.recursiveReverse(this.head);           // returned node = new head
}
```

Explain each line as you write it:

1. **`node === null`**: handles the empty list. Without it, `node.next` on `null` throws.
2. **`node.next === null`**: the real base case. A single node is already reversed, so return it. This is also the new head of the entire list.
3. **`const newHead = recursiveReverse(node.next)`**: go deep first. All link changes happen on the way **back up** (post-order work).
4. **`node.next.next = node`**: `node.next` is the tail of the reversed part. Make it point back at `node`. For one instant the two nodes point at each other (a cycle).
5. **`node.next = null`**: breaks that cycle. Skip this line and `print()` loops forever. At the outermost level, it is what terminates the final list.
6. **`return newHead`**: every frame returns the same node, the original last node.
7. **`this.tail = this.head` before the call**: the head pointer changes at the end, so save the old head as the tail up front.

---

## 5. Dry-Run Trace (Use This on the Whiteboard)

Input: `head -> [10] -> [20] -> [30] -> null`

**Going down (no links change):**

| Call      | `node` | `node.next` | Action                   |
| --------- | ------ | ----------- | ------------------------ |
| `rev(10)` | 10     | 20          | not base, recurse        |
| `rev(20)` | 20     | 30          | not base, recurse        |
| `rev(30)` | 30     | `null`      | **base case, return 30** |

**Coming back up (all the work):**

| Frame     | `newHead` | `node.next.next = node` | `node.next = null` | List state               |
| --------- | --------- | ----------------------- | ------------------ | ------------------------ |
| `rev(20)` | 30        | `30.next = 20`          | `20.next = null`   | `30 -> 20 -> null`       |
| `rev(10)` | 30        | `20.next = 10`          | `10.next = null`   | `30 -> 20 -> 10 -> null` |

- Back in `reverse()`: `this.head = 30`, `this.tail = 10`.
- Result: `head -> [30] -> [20] -> [10] -> null`.

The stack grows to depth 3, then each frame resumes, flips one link, and returns.

---

## 6. Complexity Analysis

- **Time Complexity: `O(n)`**: each node is visited once on the way down and does `O(1)` pointer work on the way up.
- **Space Complexity: `O(n)`**: the call stack holds one frame per node at the deepest point. Say this clearly: unlike the iterative version, recursion is **not** `O(1)` space.

---

## 7. Common Tier-1 Follow-Up Questions

1. **Recursive vs. iterative: which would you ship?**
   - Iterative ([`reverse-pointer-approach.md`](../pointer/reverse-pointer-approach.md)): `O(1)` space and no stack-overflow risk. Recursive is shorter and shows divide-and-conquer thinking, but each node costs a stack frame.
2. **What happens with 100,000 nodes?**
   - JavaScript engines allow roughly 10k–12k frames by default, so this throws `RangeError: Maximum call stack size exceeded`. Use the iterative version for large inputs.
3. **Does tail-call optimization save you?**
   - The version above is **not** tail-recursive, because work (`node.next.next = node`) happens after the recursive call returns. A tail-recursive form exists (below), but mainstream JS engines don't do TCO, so it doesn't help in practice.
4. **Can you write the tail-recursive / accumulator version?**
   See the full breakdown, workflow comparison, and live visualizer in [`tail-recursive-reversal-approach.md`](./tail-recursive-reversal-approach.md) and [`tail-recursive-visualizer.html`](./tail-recursive-visualizer.html):
   ```ts
   tailRecursiveReverse(curr: ListNode<T> | null = this.head, prev: ListNode<T> | null = null): ListNode<T> | null {
       if (curr === null) return prev;          // prev is the new head
       const next = curr.next;
       curr.next = prev;
       return this.tailRecursiveReverse(next, curr); // nothing left to do after the call
   }
   ```
   This flips links on the way **down** instead of on unwind, mirroring the iterative `while` loop.
5. **What happens if you forget `node.next = null`?**
   - The old head keeps pointing at the second node, which now points back at it. That is a cycle, and any traversal loops forever.
6. **What problems build on this?**
   - _Reverse Linked List II_ (reverse between `left` and `right`)
   - _Reverse Nodes in k-Group_ (reverse each chunk recursively, then link chunks)
   - _Palindrome Linked List_ (recursion can compare from both ends using the call stack)
   - _Reorder List_

---

## 8. Mistakes to Call Out Before the Interviewer Does

- **Base case checks only `node === null`**: then `node.next.next` runs on the last node and crashes. You need `node.next === null` as well.
- **Forgetting to return the new head from every frame**: later frames would see `undefined`.
- **Using `newHead.next = node`**: `newHead` is the old tail, not the node you want to attach to. The node to attach to is `node.next`.
- **Forgetting `head` / `tail`**: the links are right, but the list object still points at the wrong ends.

---

> **See also:** [tail-recursive-reversal-approach.md](./tail-recursive-reversal-approach.md) (with [tail-recursive-visualizer.html](./tail-recursive-visualizer.html)), [reverse-pointer-approach.md](../pointer/reverse-pointer-approach.md) for the iterative `O(1)` space version, and [reverse-variations.md](../reverse-variations.md) for Reverse Between and k-Group.

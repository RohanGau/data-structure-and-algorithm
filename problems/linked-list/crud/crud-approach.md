# Linked List CRUD (`LinkedList<T>`) — Interview Notes

This note maps to the `LinkedList` class in [`linkedList.ts`](./linkedList.ts) (and [`linkedList.js`](./linkedList.js)). See the pointer moves in [`crud-visualizer.html`](./crud-visualizer.html). Tests: [`linkedList.test.ts`](./linkedList.test.ts).

The list is singly linked and keeps `head`, `tail` and `length`. The `tail` pointer is what makes `append` O(1).

---

## 1. 30-Second Pitch

> "A singly linked list is nodes that each hold a value and a `next` pointer. I keep `head`, `tail` and a `length` counter. Anything at the front is O(1). `append` is O(1) because of `tail`. Anything that needs a predecessor, such as `removeLast` or `removeAt`, is O(n) because a singly linked list cannot walk backwards."

---

## 2. Operation Cost

| Method                          | Time | Why                                              |
| ------------------------------- | ---- | ------------------------------------------------ |
| `prepend`, `removeFirst`        | O(1) | Only `head` moves                                |
| `append`                        | O(1) | `tail.next = node`, then move `tail`             |
| `removeLast`                    | O(n) | Need the node before `tail`, so walk from `head` |
| `insertAt`, `removeAt`          | O(n) | Walk to index `i - 1`, then rewire two pointers  |
| `get`, `indexOf`, `removeValue` | O(n) | No random access                                 |
| `reverse`                       | O(n) | Three-pointer walk, O(1) extra space             |
| `size`, `isEmpty`               | O(1) | Read `length`                                    |

---

## 3. The Invariants to State Out Loud

1. `length === 0` exactly when `head === null` and `tail === null`.
2. `tail.next === null` always.
3. `head === tail` exactly when `length === 1`.

Every bug in this class is one of these invariants breaking.

---

## 4. Edge Cases by Method

- **`prepend` on empty list**: must set `tail` as well as `head`.
- **`append` on empty list**: same, both pointers are the new node.
- **`removeFirst` to empty**: when `head` becomes `null`, set `tail = null` too.
- **`removeLast` with one node**: delegate to `removeFirst`, otherwise `tail` is left pointing at a removed node.
- **`removeAt` last index**: updates `tail`; delegate to `removeLast`.
- **`removeValue` of the tail**: move `tail` back to `prev`.
- **`insertAt(length)`** is an append, `insertAt(0)` is a prepend; both reuse the O(1) paths and keep `tail` right.
- **Out-of-range index**: `insertAt` and `removeAt` return `false` rather than throw.

---

## 5. Dry Run: `removeAt(1)` on `10 -> 20 -> 30`

1. Index `1` is neither first nor last, so walk `index - 1 = 0` steps: `curr = 10`.
2. `curr.next = curr.next.next`, so `10 -> 30`. Node `20` is now unreachable and garbage collected.
3. `length` goes from 3 to 2. `head` and `tail` are unchanged.

---

## 6. Pitfalls

- **Forgetting `tail`** after a removal. Tests that append after an insert at the end, or after `reverse`, catch a stale `tail`.
- **Off-by-one in the walk**: to insert or remove at `i`, stop at `i - 1`, not `i`.
- **Losing the rest of the list**: set `newNode.next = curr.next` _before_ `curr.next = newNode`.
- **Mixing return types**: `indexOf` returns `number | string` ('EMPTY LIST', 'NOT FOUND'). A sentinel string is easy to misuse; `-1` is the usual convention. Know the trade-off if asked.
- **`print` and the module-level demo code** write to the console on every import.

---

## 7. Follow-Ups

1. **Doubly linked list?** Adds `prev`, making `removeLast` O(1) at the cost of memory and more pointers to keep consistent.
2. **Linked list vs array?** O(1) insert or remove at a known node and the front, versus O(1) random access and cache-friendly storage for arrays. In practice arrays win for most workloads.
3. **Detect a cycle, find the middle, merge two sorted lists:** slow and fast pointers.
4. **Reverse it:** see [reverse approaches](../reverse/reverse-variations.md).

---

> **Next:** [Palindrome list](../palindrome/stack/stack-approach.md) and [reverse pointer](../reverse/pointer/reverse-pointer-approach.md) build on this class.

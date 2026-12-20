# Binary Search (`search(nums, target)`) — Interview Notes

> **Assistant draft: owner to rewrite.** Written by an assistant as study notes, not by the owner. Replace it with your own explanation once you have re-derived the solution.

This note maps to `search()` in [`index.ts`](./index.ts). Step through it in [`binary-search-visualizer.html`](./binary-search-visualizer.html). Tests: [`index.test.ts`](./index.test.ts).

**Problem:** given a sorted array of distinct integers, return the index of `target`, or `-1`.

---

## 1. 30-Second Pitch

> "The array is sorted, so one comparison with the middle element tells me which half cannot contain the target. I keep a closed range `[lo, hi]`, check `mid`, and discard half each time. That halves the problem every step: **O(log n) time, O(1) space**."

---

## 2. The Invariant

The loop is `while (lo <= hi)` with `hi = nums.length - 1`. That is a **closed range**: both ends are still candidates. Everything follows from it:

- Loop while the range is non-empty: `lo <= hi`.
- Mismatch discards `mid` too: `lo = mid + 1` or `hi = mid - 1`.
- Range empty (`lo > hi`) means the target is absent.

Choose one convention (closed `[lo, hi]` or half-open `[lo, hi)`) and never mix them.

---

## 3. Walk-Through of the Code

1. `mid = lo + Math.floor((hi - lo) / 2)`. Equivalent to `(lo + hi) / 2` but cannot overflow in fixed-width languages. In JS it also avoids a non-integer.
2. Equal: return `mid`.
3. `value < target`: the target is right, so `lo = mid + 1`.
4. Otherwise: `hi = mid - 1`.

---

## 4. Dry Run

`nums = [1, 3, 5, 7, 9, 11]`, `target = 4`

| lo  | hi  | mid | nums[mid] | action                 |
| --- | --- | --- | --------- | ---------------------- |
| 0   | 5   | 2   | 5         | too big, `hi = 1`      |
| 0   | 1   | 0   | 1         | too small, `lo = 1`    |
| 1   | 1   | 1   | 3         | too small, `lo = 2`    |
| 2   | 1   | -   | -         | `lo > hi`, return `-1` |

---

## 5. Complexity

- **Time `O(log n)`**: the range halves each step, so at most `floor(log2 n) + 1` iterations.
- **Space `O(1)`**: iterative. A recursive version uses `O(log n)` stack.

---

## 6. Pitfalls

- **Infinite loop**: `lo = mid` or `hi = mid` in a closed-range loop can stall when `lo + 1 === hi`.
- **`<` instead of `<=`** in the loop condition: misses a one-element range.
- **Overflow** in `(lo + hi) / 2` for large indexes in other languages.
- **Unsorted input**: the result is meaningless; state the precondition.
- **Empty array**: `hi = -1`, the loop never runs, returns `-1`.

---

## 7. Follow-Ups

1. **Duplicates; first or last occurrence?** Do not return on a match; keep searching one side (lower and upper bound).
2. **Insert position** (lower bound): return `lo` when the loop ends.
3. **Rotated array:** see [Search in Rotated Sorted Array](../search-rotated/search-rotated-approach.md).
4. **Search on the answer** (square root, capacity to ship packages, Koko eating bananas): binary search over a monotonic condition, not an array.

---

> **Next:** [Search in Rotated Sorted Array](../search-rotated/search-rotated-approach.md).

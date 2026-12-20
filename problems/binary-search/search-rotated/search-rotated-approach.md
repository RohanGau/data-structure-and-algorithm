# Search in Rotated Sorted Array (`searchRotated(nums, target)`) — Interview Notes

> **Assistant draft: owner to rewrite.** Written by an assistant as study notes, not by the owner. Replace it with your own explanation once you have re-derived the solution.

This note maps to `searchRotated()` in [`index.ts`](./index.ts). Step through it in [`search-rotated-visualizer.html`](./search-rotated-visualizer.html). Tests: [`index.test.ts`](./index.test.ts).

**Problem:** a sorted array of **distinct** values was rotated at an unknown pivot (`[0,1,2,4,5,6,7]` becomes `[4,5,6,7,0,1,2]`). Return the index of `target` or `-1` in O(log n).

---

## 1. 30-Second Pitch

> "Plain binary search breaks because the array is not globally sorted. But after splitting at `mid`, **at least one half is always sorted**. I find which one by comparing `nums[lo]` with `nums[mid]`, then check whether the target lies inside that sorted half. If it does I keep that half, otherwise I keep the other. Still halving each step: **O(log n) time, O(1) space**."

---

## 2. How to Tell Which Half Is Sorted

- `nums[lo] <= nums[mid]`: the **left** half `[lo..mid]` is sorted (no pivot inside).
- Otherwise the **right** half `[mid..hi]` is sorted.

The `<=` matters: when `lo === mid` (a one or two element range) the left "half" is a single element and is trivially sorted.

---

## 3. Walk-Through of the Code

1. `mid` equals target: return it.
2. Left sorted: the target is in it if `first <= target && target < value`. Then `hi = mid - 1`, else `lo = mid + 1`.
3. Right sorted: the target is in it if `value < target && target <= last`. Then `lo = mid + 1`, else `hi = mid - 1`.

The bounds are strict on the `mid` side because `mid` was already compared, and inclusive on the outer side.

---

## 4. Dry Run

`nums = [4, 5, 6, 7, 0, 1, 2]`, `target = 0`

| lo  | hi  | mid | nums[mid] | sorted half | target in it? | next              |
| --- | --- | --- | --------- | ----------- | ------------- | ----------------- |
| 0   | 6   | 3   | 7         | left 4..7   | no            | `lo = 4`          |
| 4   | 6   | 5   | 1         | left 0..1   | yes           | `hi = 4`          |
| 4   | 4   | 4   | 0         |             |               | found, return `4` |

--- | --------- | ----------- | ------------- | ----------- |
| 0 | 6 | 3 | 7 | left 4..7 | no | `lo = 4` |
| 4 | 6 | 5 | 1 | left 0..1 | no, 0 < 1 yes? | see below |

At `lo = 4`: `nums[4] = 0 <= nums[5] = 1`, so the left half `[0, 1]` is sorted. `0 <= 0 && 0 < 1` is true, so `hi = 4`. Next `mid = 4`, value `0`, found at index 4.

---

## 5. Complexity

- **Time `O(log n)`**, **space `O(1)`**: one comparison group per halving.

---

## 6. Pitfalls

- **Strict vs inclusive bounds** on the target-in-half test. Getting `<` and `<=` the wrong way round skips the element at an end.
- **`first < value`** instead of `<=`: breaks two-element ranges such as `[3, 1]` searching for `1`.
- **Duplicates** break the "which half is sorted" test (`[1, 0, 1, 1, 1]`), degrading to O(n). This code assumes distinct values.
- **Finding the pivot first, then two searches** works but is more code. The single-pass version is the expected one.
- **Not rotated at all** (`[1,2,3]`): handled, because the left half is always sorted.

---

## 7. Follow-Ups

1. **With duplicates (Search in Rotated Array II):** when `nums[lo] === nums[mid] === nums[hi]`, shrink both ends by one. Worst case O(n).
2. **Find the minimum** in a rotated array: compare `mid` with `hi`.
3. **How many rotations?** The index of the minimum.

---

> **Back to basics:** [Binary Search](../binary-search/binary-search-approach.md).

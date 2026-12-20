# Two Sum (`twoSum(nums, target)`) — Interview Notes

This note maps to `twoSum()` in [`twoSum.ts`](./twoSum.ts) (and [`twoSum.js`](./twoSum.js)). Step through it in [`two-sum-visualizer.html`](./two-sum-visualizer.html). Tests: [`twoSum.test.ts`](./twoSum.test.ts).

**Problem:** return the indices of the two numbers in `nums` that add up to `target`. Exactly one pair exists in the classic version; the code returns `[]` when none does.

---

## 1. 30-Second Pitch

> "For each number I need `target - number`. Instead of scanning the rest of the array for it, I keep a hash map of values I have already passed, from value to index. If the complement is in the map I am done; otherwise I store the current number and move on. One pass, **O(n) time, O(n) space**. The brute force is two nested loops, O(n²) time, O(1) space."

---

## 2. Approaches

| Approach                      | Time       | Space | When to pick it                                      |
| ----------------------------- | ---------- | ----- | ---------------------------------------------------- |
| Brute force, two loops        | O(n²)      | O(1)  | Tiny input, or memory is the limit                   |
| Sort + two pointers           | O(n log n) | O(n)  | Need values only. Sorting loses the original indices |
| One-pass hash map (this code) | **O(n)**   | O(n)  | The default answer                                   |

---

## 3. Walk-Through of the Code

1. `seen` maps a value to the index where it was last seen.
2. For index `i`, look up `target - num`. A hit returns `[matchIndex, i]`, the earlier index first.
3. A miss stores `num -> i` and continues.
4. Falling out of the loop returns `[]`.

The lookup happens **before** the store. That order is what stops an element from pairing with itself: `[3]` with target `6` must not return `[0, 0]`.

---

## 4. Dry Run

`nums = [3, 2, 4]`, `target = 6`

| `i` | `num` | need | `seen` before  | Action               |
| --- | ----- | ---- | -------------- | -------------------- |
| 0   | 3     | 3    | `{}`           | miss, store `3 -> 0` |
| 1   | 2     | 4    | `{3: 0}`       | miss, store `2 -> 1` |
| 2   | 4     | 2    | `{3: 0, 2: 1}` | hit, return `[1, 2]` |

Note the trap: at `i = 0` the need is `3`, which is the number itself. The map is still empty, so it correctly misses.

---

## 5. Complexity

- **Time `O(n)`**: one pass, each `Map` lookup and insert is O(1) on average.
- **Space `O(n)`**: the map holds up to `n - 1` entries before a hit.

---

## 6. Pitfalls

- **Storing before looking up**: lets one element pair with itself.
- **Duplicates**: `[3, 3]` with target `6` works because the first `3` is stored before the second is looked up. Overwriting an older index with a newer one is fine here, since the earlier index is only needed if the complement is the same value.
- **`if (matchIndex)` instead of `!== undefined`**: index `0` is falsy and would be skipped. The code uses `!== undefined` for this reason.
- **Returning values instead of indices.**
- **Negative numbers and zero** are fine as `Map` keys; they break approaches that use the value as an array index.
- **Top-level `console.log` in the solution file**: it runs on import, so every test run prints it. Harmless, but remove it once the problem is done.

---

## 7. Follow-Ups

1. **Array is sorted?** Use two pointers, O(n) time and O(1) space (this is Two Sum II).
2. **Return all pairs, or count them?** Track counts in the map and watch for double counting.
3. **Input is a stream?** The one-pass map already works online.
4. **Three Sum, Four Sum, Two Sum with a BST:** the same complement idea, usually after sorting.

---

> **Next:** the same "remember what I have seen" pattern drives [Group Anagrams](../hash-map/group-anagrams/group-anagrams-approach.md).

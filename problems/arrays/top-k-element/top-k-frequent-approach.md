# Top K Frequent Elements (`topKFrequent(nums, k)`) — Tier-1 Interview Explanation Guide

This note maps to `topKFrequent()` in [`index.ts`](./index.ts) (LeetCode 347). Step through it live in [`top-k-visualizer.html`](./top-k-visualizer.html), which has a preset button for every test case below. The tests live in [`index.test.ts`](./index.test.ts).

**Problem:** given an integer array `nums` and an integer `k`, return the `k` most frequent elements. The answer may be returned in **any order**.

**Constraints (from the problem):** `1 <= nums.length <= 10^5`, `-10^4 <= nums[i] <= 10^4`, `k` is in `[1, number of distinct elements]`, and the answer is **guaranteed to be unique**.

---

## 1. 30-Second Opening Pitch

> "First I count how often each value appears with a hash map. Then, instead of sorting by frequency, I use **bucket sort**: a frequency can be at most `n`, so I make `n + 1` buckets where the index is the frequency and each bucket holds the values with that frequency. Finally I read the buckets from the highest index down and stop as soon as I have `k` values. That's **O(n) time and O(n) space**, which beats the O(n log n) of sorting. If `n` were huge and `k` tiny, a size-`k` min-heap gives O(n log k) with O(k) extra space beyond the map."

---

## 2. Clarifying Questions to Ask First

Asking these before coding is what a senior candidate does:

1. **Can the answer be in any order?** Yes, which is why the tests sort before comparing.
2. **What if there's a tie at the cutoff?** For example `[1, 2, 3, 3, 4, 4]` with `k = 1` has two equally valid answers. The problem guarantees the answer is unique, so this can't happen with valid input. Say so out loud, then mention what you would do otherwise (return any, or break ties by value).
3. **Is `k` always valid?** Yes: `1 <= k <= distinct count`. State whether you'll validate or trust it.
4. **Are values bounded?** `±10^4`, so a frequency array or object keyed by value would also work, but a `Map` is the safe general choice. Negative numbers are fine as `Map` keys, and unsafe as array indexes.
5. **Can I mutate the input?** The solution doesn't need to, and there's a test that checks it doesn't.

---

## 3. Three Approaches (Know All Three, Implement the Best One)

| Approach                             | Time       | Space                | When to pick it                                                           |
| ------------------------------------ | ---------- | -------------------- | ------------------------------------------------------------------------- |
| **Sort the map entries by count**    | O(n log n) | O(n)                 | Quickest to write. Fine as a first pass or if the interviewer accepts it. |
| **Min-heap of size `k`**             | O(n log k) | O(n) map + O(k) heap | `k` is much smaller than the distinct count, or the data is a stream.     |
| **Bucket sort (the one visualized)** | **O(n)**   | O(n)                 | The "follow-up" answer: better than O(n log n).                           |

The problem's follow-up says: _"Your algorithm's time complexity must be better than O(n log n)."_ Both the heap and the bucket sort satisfy that. Bucket sort is strictly better in the worst case, and the heap is simpler to extend to streaming data.

---

## 4. Step-by-Step Walkthrough (Bucket Sort)

```ts
export function topKFrequent(nums: number[], k: number): number[] {
  // 1. Count frequencies
  const freq = new Map<number, number>();
  for (const num of nums) {
    freq.set(num, (freq.get(num) ?? 0) + 1);
  }

  // 2. Bucket values by frequency (index = frequency)
  const buckets: number[][] = Array.from({ length: nums.length + 1 }, () => []);
  for (const [num, count] of freq) {
    buckets[count]!.push(num);
  }

  // 3. Read buckets from highest frequency down until we have k values
  const result: number[] = [];
  for (let f = buckets.length - 1; f > 0 && result.length < k; f--) {
    for (const num of buckets[f]!) {
      result.push(num);
      if (result.length === k) return result;
    }
  }
  return result;
}
```

### Step 1: Count with a `Map`

- `freq.get(num) ?? 0` handles the "first time seen" case: `get` returns `undefined`, so `??` falls back to `0`. Prefer `??` over `||` because it only reacts to `null`/`undefined` and says what you mean.
- A `Map<number, number>` is better than a plain object: keys stay numbers (an object would stringify `-2` to `"-2"`), and there are no prototype-key surprises.

### Step 2: Why `nums.length + 1` buckets?

- The largest possible frequency is `n` (every element identical). Frequencies run `1..n`, so index `n` must exist, which means length `n + 1`. Bucket `0` is never used.
- `Array.from({ length }, () => [])` gives **separate** arrays. `new Array(n + 1).fill([])` is a classic bug: every slot would share one array.
- `buckets[count]!` is needed under `noUncheckedIndexedAccess` (your `tsconfig.json` has it on). It's safe because `count <= n`.

### Step 3: Why scan from the top and stop early?

- The values with the highest frequency sit in the highest buckets, so the first `k` values we meet are the answer.
- The `f > 0 && result.length < k` guard plus the `return` inside the inner loop means we never touch lower buckets once we have `k` values.

---

## 5. Dry-Run Trace (Use This on the Whiteboard)

Input: `nums = [1, 1, 1, 2, 2, 3]`, `k = 2` (`n = 6`)

**Phase 1: count**

| Element | `freq` after         |
| ------- | -------------------- |
| 1       | `{1: 1}`             |
| 1       | `{1: 2}`             |
| 1       | `{1: 3}`             |
| 2       | `{1: 3, 2: 1}`       |
| 2       | `{1: 3, 2: 2}`       |
| 3       | `{1: 3, 2: 2, 3: 1}` |

**Phase 2: bucket** (7 buckets, index 0 to 6)

| Index  | 0   | 1     | 2     | 3     | 4   | 5   | 6   |
| ------ | --- | ----- | ----- | ----- | --- | --- | --- |
| Values |     | `[3]` | `[2]` | `[1]` |     |     |     |

**Phase 3: collect** (`f` goes 6 down to 1)

| `f` | `buckets[f]` | Action                             | `result` |
| --- | ------------ | ---------------------------------- | -------- |
| 6   | `[]`         | skip                               | `[]`     |
| 5   | `[]`         | skip                               | `[]`     |
| 4   | `[]`         | skip                               | `[]`     |
| 3   | `[1]`        | push 1                             | `[1]`    |
| 2   | `[2]`        | push 2, `length === k`, **return** | `[1, 2]` |

Result: `[1, 2]`. Bucket 1 (`[3]`) is never visited.

---

## 6. Complexity Analysis

- **Time: `O(n)`**: one pass to count, one pass over the distinct values to bucket them (at most `n`), and one pass over at most `n + 1` buckets and `d` values to collect.
- **Space: `O(n)`**: the map holds up to `d` entries and the buckets array has `n + 1` slots holding `d` values in total.

**Heap alternative:** each of the `d` distinct entries is pushed (and sometimes popped) on a size-`k` min-heap keyed by count, which costs `O(log k)` each, so `O(n + d log k)`, i.e. `O(n log k)` in the worst case.

---

## 7. Test Case Catalogue

Every case below is in [`index.test.ts`](./index.test.ts) and has a matching preset in the visualizer. The tests sort the output before comparing, because the order is unspecified.

| Group       | Case                        | `nums`, `k`                                             | Expected                               | What it catches                                    |
| ----------- | --------------------------- | ------------------------------------------------------- | -------------------------------------- | -------------------------------------------------- |
| Examples    | Statement example 1         | `[1,1,1,2,2,3]`, 2                                      | `[1,2]`                                | The baseline                                       |
| Examples    | Statement example 2         | `[1]`, 1                                                | `[1]`                                  | Smallest valid input                               |
| Typical     | `k = 1`                     | `[4,4,4,6,6,7]`, 1                                      | `[4]`                                  | Returns exactly one value                          |
| Typical     | Winner at the end           | `[7,8,8,9,9,9]`, 2                                      | `[8,9]`                                | Not relying on first-seen order                    |
| Typical     | Interleaved duplicates      | `[3,1,3,2,1,3]`, 2                                      | `[1,3]`                                | Counting non-adjacent duplicates                   |
| Typical     | Large frequency gap         | `[1,1,1,1,2,2,3]`, 2                                    | `[1,2]`                                | Empty buckets between hits                         |
| Typical     | Three frequency levels      | `[5,5,5,6,6,7,8,8,8,8]`, 2                              | `[5,8]`                                | Picks by rank, not by value                        |
| Edge        | All elements the same       | `[5,5,5,5]`, 1                                          | `[5]`                                  | Frequency equal to `n` (top bucket index)          |
| Edge        | `k` = distinct (all unique) | `[3,1,2]`, 3                                            | `[1,2,3]`                              | Everything in bucket 1, all returned               |
| Edge        | `k` = distinct (mixed)      | `[1,1,1,1,2,2,3]`, 3                                    | `[1,2,3]`                              | Scanning all the way to bucket 1                   |
| Edge        | Two elements                | `[1,2]`, 2                                              | `[1,2]`                                | Tiny `n`                                           |
| Edge        | Negatives                   | `[-1,-1,-2,-2,-2,3]`, 2                                 | `[-2,-1]`                              | Negative keys (breaks array-indexed counting)      |
| Edge        | Zero                        | `[0,0,0,1,1,2]`, 2                                      | `[0,1]`                                | `0` is falsy: breaks `if (freq[num])`-style checks |
| Edge        | Mixed signs                 | `[-5,0,0,5,5,5,-5,-5,-5]`, 2                            | `[-5,5]`                               | Negative, zero and positive together               |
| Edge        | Bounds                      | `[10000,10000,-10000,-10000,-10000,0]`, 2               | `[-10000,10000]`                       | The `±10^4` limits                                 |
| Ties        | Tie among the top-k         | `[1,2,3,3,4,4]`, 2                                      | `[3,4]`                                | Two values sharing one bucket, both needed         |
| Ties        | Tie below the cutoff        | `[9,9,9,1,2,3]`, 1                                      | `[9]`                                  | Lower tied values must not leak in                 |
| Properties  | Exactly `k` elements        | `k = 1..4` on one array                                 | length equals `k`                      | Over- or under-returning                           |
| Properties  | No duplicates in output     |                                                         | `Set` size equals length               | Pushing a value twice                              |
| Properties  | Values come from the input  |                                                         | all present in `nums`                  | Index/value mix-ups (returning counts)             |
| Properties  | Input not mutated           |                                                         | array unchanged                        | In-place sort of `nums`                            |
| Properties  | Deterministic               |                                                         | same set both runs                     | Accidental randomness                              |
| Properties  | Growing prefix              | `k = 1..4`                                              | `{8}`, `{2,8}`, `{2,5,8}`, `{1,2,5,8}` | The ranking is consistent across `k`               |
| Performance | ~97k elements, shuffled     | values `0..440`, value `v` appears `v+1` times, `k = 5` | `[436..440]`                           | O(n²) solutions (under 1 s budget)                 |

Run just this file with `npx vitest run problems/arrays/top-k-element`.

---

## 8. Common Mistakes to Call Out Before the Interviewer Does

- **Returning counts instead of values**: pushing `count` or the index `f` into `result`. The "values come from the input" test catches it.
- **Sharing one array across buckets**: `new Array(n + 1).fill([])`. Every bucket would be the same array.
- **Too few buckets**: `new Array(n)` makes the max index `n - 1`, so `[5,5,5,5]` (frequency 4, `n = 4`) writes to index 4 and breaks.
- **Indexing counts by value**: `counts[num]++` on an array fails for negatives, and on a plain object turns keys into strings.
- **Falsy-zero bug**: `if (freq[num])` skips `0`. Use `Map.has` / `??`.
- **Sorting in place**: `nums.sort(...)` mutates the caller's array.
- **Cutting a tie in half**: valid input never allows it, but know how you would handle it if the interviewer relaxes the guarantee.

---

## 9. Common Tier-1 Follow-Up Questions

1. **What if `k` is tiny and `n` is huge?**
   - A size-`k` min-heap keeps only `k` candidates: `O(n log k)` time. For `k = 10` that's effectively linear, and the heap itself is `O(k)`.
2. **What if the numbers arrive as a stream?**
   - Keep the map plus a size-`k` min-heap (or an indexed priority queue) and update on each arrival. Bucket sort needs `n` up front, so it doesn't fit.
3. **What if two values tie at the cutoff?**
   - Clarify the tie-break rule (smaller value first, first-seen first, or any). With a heap, break ties in the comparator. With buckets, sort the tied bucket's values.
4. **What if it doesn't fit in memory?**
   - Hash-partition values into files so each partition's map fits, take each partition's top-`k`, then merge those candidates. Or use a Count-Min Sketch plus heap for approximate top-`k`.
5. **Can you do it without extra space beyond the map?**
   - Not meaningfully. `O(d)` for the map is required to count, and buckets reuse the same order of space.
6. **What related problems build on this?**
   - _Top K Frequent Words_ (tie-break lexicographically, heap comparator matters)
   - _K Closest Points to Origin_ (same heap pattern, different key)
   - _Kth Largest Element in an Array_ (quickselect or heap)
   - _Sort Characters by Frequency_ (same buckets, over characters)

---

> **Next:** after you can explain bucket sort cold, implement the min-heap version too and compare. A heap is the pattern behind most "top k" and "kth largest" questions.

# Product of Array Except Self (`productExceptSelf(nums)`) — Tier-1 Interview Explanation Guide

This note maps to `productExceptSelf()` in [`index.ts`](./index.ts) (LeetCode 238). Step through it live in [`product-except-self-visualizer.html`](./product-except-self-visualizer.html): it has a preset button for every test case and a **"Division trick"** toggle that shows exactly why the obvious shortcut breaks on zeros. The tests live in [`index.test.ts`](./index.test.ts) (JS mirror: [`index.test.js`](./index.test.js)).

**Problem:** given an integer array `nums`, return an array `answer` where `answer[i]` is the product of every element of `nums` **except** `nums[i]`. You must run in **O(n)** time and **without using division**.

**Constraints (from the problem):** `2 <= nums.length <= 10^5`, `-30 <= nums[i] <= 30`, and the product of any prefix or suffix of `nums` fits in a **32-bit integer**.

**Follow-up:** solve it in **O(1) extra space**. The output array does not count as extra space.

---

## 1. 30-Second Opening Pitch

> "`answer[i]` is the product of everything to the **left** of `i` times the product of everything to the **right** of `i`. So I compute those two halves with two passes over one output array. Pass 1 goes left to right and stores the running prefix product in `result[i]`. Pass 2 goes right to left and multiplies each `result[i]` by a running suffix product. No division, so zeros are not a special case. That's **O(n) time and O(1) extra space**, since the output array doesn't count."

---

## 2. Clarifying Questions to Ask First

1. **Can I use division?** No, and say why you wouldn't want to anyway: a zero in the array makes division unsafe (section 3).
2. **Can the array contain zeros? Negatives?** Yes to both. They are the whole difficulty of the problem.
3. **Can the product overflow?** The statement guarantees prefix and suffix products fit in 32 bits. In JS, doubles are exact up to `2^53`, so it is safe here. For larger inputs you would mention `BigInt` or modular arithmetic.
4. **What is the minimum length?** 2, so there is always at least one other element.
5. **Does the O(1) space follow-up count the output array?** No. Confirm it, because it changes which solution is "optimal".

---

## 3. Why the Obvious Approach Fails (Division)

```ts
const total = nums.reduce((a, b) => a * b, 1);
return nums.map((x) => total / x);
```

It is O(n) and fine when there are no zeros. With zeros it breaks:

| Zeros in `nums` | `total`  | What should happen                                                           | What division does                                                                     |
| --------------- | -------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 0               | non-zero | `total / nums[i]`                                                            | Correct                                                                                |
| exactly 1       | 0        | Only the zero's own index is non-zero (it's the product of all the _others_) | `0 / 0 = NaN` at that index, and the information was thrown away when `total` became 0 |
| 2 or more       | 0        | Every answer is `0`                                                          | `0 / 0 = NaN` at each zero's index                                                     |

A correct division solution has to **count the zeros** and special-case 0, 1 and 2+ of them. That is the mess prefix × suffix avoids. (This is also why the problem bans division: it removes the shortcut.)

---

## 4. Approaches (Know All, Implement the Best)

| Approach                                                | Time     | Extra space | Verdict                                                                            |
| ------------------------------------------------------- | -------- | ----------- | ---------------------------------------------------------------------------------- |
| **Brute force** (nested loops)                          | O(n²)    | O(1)        | Correct. Too slow for `n = 10^5` (about 10^10 steps).                              |
| **Division + count zeros**                              | O(n)     | O(1)        | Correct only with careful zero handling, and disallowed by the problem             |
| **Prefix array × suffix array**                         | O(n)     | O(n)        | Clean and easy to explain: `left[i]`, `right[i]`, `answer[i] = left[i] * right[i]` |
| **Prefix pass + running suffix variable** (implemented) | **O(n)** | **O(1)**    | The follow-up answer: reuse the output array for the left products                 |

**Say it in this order in an interview:** brute force, then why division fails, then the two-array version, then collapse it to the in-place version. Each step motivates the next.

---

## 5. Step-by-Step Walkthrough

```ts
export function productExceptSelf(nums: number[]): number[] {
  const n = nums.length;
  const result: number[] = new Array(n).fill(1);

  // Pass 1: prefix products. prefix = product of nums[0..i-1].
  let prefix = 1;
  for (let i = 0; i < n; i++) {
    result[i] = prefix;
    prefix *= nums[i]!;
  }

  // Pass 2: fold in suffix products. suffix = product of nums[i+1..n-1].
  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    result[i] = result[i]! * suffix;
    suffix *= nums[i]!;
  }

  return result;
}
```

### Pass 1: left products

- **Invariant:** at the top of iteration `i`, `prefix` equals the product of `nums[0..i-1]`.
- **Order matters:** assign `result[i] = prefix` **before** `prefix *= nums[i]`. Doing it the other way round would include `nums[i]` in its own answer. This is the most common off-by-one: a version that includes `nums[i]` in its own prefix fails 28 of the 38 tests.
- At `i = 0` nothing is to the left, and the product of nothing is `1`, which is why `prefix` starts at `1`.

### Pass 2: right products

- **Invariant:** at the top of iteration `i` (going down), `suffix` equals the product of `nums[i+1..n-1]`.
- `result[i]` already holds the left product, so `result[i] * suffix` is left × right.
- Same ordering rule: use `suffix` **before** folding in `nums[i]`.

### Why zeros are not a special case

Nothing is divided. If a zero is on the left, every later `prefix` becomes 0; if it's on the right, every earlier `suffix` becomes 0. The zero's own index gets `left × right` with the zero _excluded from both_, which is exactly the product of the others. The arithmetic handles 0, 1 or many zeros without any `if`.

---

## 6. Dry-Run Trace (Use This on the Whiteboard)

Input: `nums = [1, 2, 3, 4]`

**Pass 1 (left to right):**

| `i` | `nums[i]` | `result[i] = prefix` | `prefix` after |
| --- | --------- | -------------------- | -------------- |
| 0   | 1         | 1                    | 1              |
| 1   | 2         | 1                    | 2              |
| 2   | 3         | 2                    | 6              |
| 3   | 4         | 6                    | 24             |

After pass 1, `result = [1, 1, 2, 6]` (the product of everything to the left).

**Pass 2 (right to left):**

| `i` | `result[i]` before | `suffix` | `result[i] = result[i] * suffix` | `suffix` after |
| --- | ------------------ | -------- | -------------------------------- | -------------- |
| 3   | 6                  | 1        | 6                                | 4              |
| 2   | 2                  | 4        | 8                                | 12             |
| 1   | 1                  | 12       | 12                               | 24             |
| 0   | 1                  | 24       | 24                               | 24             |

Result: `[24, 12, 8, 6]`.

**With a zero: `[-1, 1, 0, -3, 3]`**

| Pass                                                                       | State                                                                              |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| After pass 1 (left products)                                               | `[1, -1, -1, 0, 0]`: once the `0` is in the prefix, every later left product is 0  |
| Pass 2 right products (`suffix` before each `i`, from `i = 4` down to `0`) | `1, 3, -9, 0, 0`: once the `0` is in the suffix, every earlier right product is 0  |
| Multiply                                                                   | `[0, 0, 9, 0, 0]`: only index 2 (the zero itself) is non-zero, since `-1 × -9 = 9` |

---

## 7. Complexity Analysis

- **Time: `O(n)`**: two sequential loops over `n` elements, `O(1)` work each.
- **Space: `O(1)` extra**: `prefix`, `suffix`, `n` and the loop index. The `result` array is the required output, so it doesn't count. If the interviewer _does_ count it, the answer is `O(n)`, and then the simpler two-array version is equally good.

---

## 8. Test Case Catalogue

Every group is in [`index.test.ts`](./index.test.ts) and mirrored in [`index.test.js`](./index.test.js). The visualizer's preset buttons cover the same inputs.

| Group       | Case                              | `nums`                        | Expected                          | What it catches                       |
| ----------- | --------------------------------- | ----------------------------- | --------------------------------- | ------------------------------------- |
| Examples    | Statement example 1               | `[1,2,3,4]`                   | `[24,12,8,6]`                     | Baseline                              |
| Examples    | Statement example 2               | `[-1,1,0,-3,3]`               | `[0,0,9,0,0]`                     | Zero plus negatives                   |
| Typical     | Minimum length                    | `[2,3]`                       | `[3,2]`                           | Each answer is just the other element |
| Typical     | All ones                          | `[1,1,1,1]`                   | `[1,1,1,1]`                       | Identity values                       |
| Typical     | All the same                      | `[2,2,2]`                     | `[4,4,4]`                         | Symmetric input                       |
| Typical     | Ascending / descending            | `[1,2,3]`, `[3,2,1]`          | `[6,3,2]`, `[2,3,6]`              | Direction mix-ups between passes      |
| Typical     | One large value                   | `[1,1,10,1]`                  | `[10,10,1,10]`                    | Large factor in the middle            |
| Typical     | 1 to 10                           | `[1..10]`                     | `3628800 / i` values              | Longer arrays, bigger products        |
| Typical     | `30^5` each                       | `[30,30,30,30,30,30]`         | all `24300000`                    | The value bound; 32-bit range         |
| Zeros       | One zero (middle)                 | `[1,2,0,4]`                   | `[0,0,8,0]`                       | The core trap                         |
| Zeros       | One zero (start / end)            | `[0,2,3]`, `[2,3,0]`          | `[6,0,0]`, `[0,0,6]`              | Prefix or suffix seeded wrongly       |
| Zeros       | One zero, two elements            | `[0,5]`, `[5,0]`              | `[5,0]`, `[0,5]`                  | Smallest zero cases                   |
| Zeros       | Two zeros                         | `[0,0,3]`                     | `[0,0,0]`                         | Everything must be 0                  |
| Zeros       | Zeros at both ends                | `[0,1,2,0]`                   | `[0,0,0,0]`                       | Zero on each side of every element    |
| Zeros       | All zeros                         | `[0,0,0,0]`                   | `[0,0,0,0]`                       | Degenerate input                      |
| Zeros       | Zero among negatives              | `[-2,0,-3]`                   | `[0,6,0]`                         | Sign of the single non-zero answer    |
| Zeros       | No NaN / Infinity                 | several                       | all finite                        | Division (`0 / 0`)                    |
| Zeros       | Non-zero only at the zero's index | `[4,0,5,6]`                   | `[0,120,0,0]`                     | Same, explicit                        |
| Negatives   | All negative (odd / even count)   | `[-1,-2,-3]`, `[-1,-2,-3,-4]` | `[6,3,2]`, `[-24,-12,-8,-6]`      | Sign handling                         |
| Negatives   | One negative                      | `[-2,3]`, `[-1,2,3,4]`        | `[3,-2]`, `[24,-12,-8,-6]`        | Sign flips                            |
| Negatives   | Two negatives                     | `[-1,-1]`                     | `[-1,-1]`                         | Sign of a single product              |
| Negatives   | Mixed signs                       | `[2,-3,4]`                    | `[-12,8,-6]`                      | General case                          |
| Negatives   | Alternating `1`, `-1`             | `[1,-1,1,-1]`                 | `[1,-1,1,-1]`                     | Sign pattern                          |
| Negatives   | Bounds                            | `[-30,30,-30,30]`             | `[-27000,27000,-27000,27000]`     | Extremes                              |
| Properties  | Same length                       |                               |                                   | Wrong output size                     |
| Properties  | Input not mutated                 |                               |                                   | In-place multiplication of `nums`     |
| Properties  | New array returned                |                               |                                   | Returning `nums` itself               |
| Properties  | `result[i] * nums[i] === total`   | `[3,-1,4,2,5]`                |                                   | Wrong values that still "look right"  |
| Properties  | Repeatable                        |                               |                                   | State leaking between calls           |
| Properties  | Matches brute force               | five fixed arrays             |                                   | A second opinion                      |
| Random      | 300 seeded arrays, values `-5..5` | length 2 to 8, zeros included | equals brute force                | Anything the hand cases missed        |
| Performance | 10^5 elements of ±1               |                               | spot-checked answers              | O(n²) solutions (under 1 s budget)    |
| Performance | 10^5 elements, one zero           |                               | only the zero's index is non-zero | Zero handling at scale                |

Run just this folder with `npx vitest run problems/arrays/product-expect-self`. I also confirmed the suite has teeth: plain division fails 15 of 38, a "division that forgot the exactly-one-zero case" fails 11, a prefix that includes `nums[i]` fails 28, and the O(n²) brute force fails both performance tests.

### A JavaScript-only gotcha: `-0`

`0 * -1` is `-0` in JS, and `toEqual` treats `-0` and `0` as different. The solution may legitimately return `-0` for a "zero" answer. The tests normalize with `x + 0` (which turns `-0` into `0`) before comparing, and the visualizer prints `0`. LeetCode's checker doesn't care, but a unit test does, and it is a good detail to mention if asked about JS-specific pitfalls.

---

## 9. Common Mistakes to Call Out Before the Interviewer Does

- **Using division**: forbidden, and wrong with zeros (`0 / 0 = NaN`).
- **Counting `nums[i]` in its own answer**: updating `prefix` / `suffix` _before_ writing `result[i]` instead of after.
- **Starting `prefix` or `suffix` at `0`**: the multiplicative identity is `1`.
- **Allocating two full arrays and calling it O(1)**: that's O(n) extra space. Be exact about which version you wrote.
- **Mutating `nums`**: multiplying in place destroys the input you still need in pass 2.
- **Forgetting the zero cases entirely**: test `[1,2,0,4]` and `[0,0,3]` before saying you're done.
- **Overflow assumptions**: the guarantee is 32-bit, but without it you'd need `BigInt` or a modulus.

---

## 10. Common Tier-1 Follow-Up Questions

1. **Can you do it with O(1) extra space?**
   - Yes, that's the implemented version: reuse `result` for the left products, then fold in a running `suffix` variable.
2. **Can you do it with division, correctly?**
   - Count zeros. With 0 zeros: `total / nums[i]`. With 1 zero: only that index gets the product of the non-zeros, others get 0. With 2+: all zeros. It works, but the prefix × suffix version is shorter and has no branches.
3. **What if the product can overflow?**
   - Use `BigInt`, or compute modulo a prime (division by multiplicative inverse then becomes possible, but prefix × suffix still doesn't need it).
4. **What if the array is huge or arrives as a stream?**
   - Pass 1 can run online; pass 2 needs the whole array (or stored suffix products). Mention that this is an inherent two-direction dependency.
5. **What if some elements change (point updates)?**
   - Recomputing is O(n). A segment tree (or Fenwick tree for a group with inverses) answers "product of everything except `i`" in O(log n) per query and per update.
6. **Where else does the prefix / suffix idea show up?**
   - _Trapping Rain Water_ (prefix max and suffix max), _Subarray Sum Equals K_ (prefix sums), _Range Sum Query_ (prefix sums), _Best Time to Buy and Sell Stock_ (running min), _Maximum Product Subarray_ (running max and min products).

---

> **Back to:** [`../encoded/encode-decode-approach.md`](../encoded/encode-decode-approach.md) for the previous array problem. Once you can explain the two-pass version cold, try rewriting it with separate `left[]` and `right[]` arrays to see exactly which O(n) space the optimization removes.

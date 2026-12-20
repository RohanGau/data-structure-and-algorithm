# Daily Temperatures (`dailyTemperatures(temps)`) — Interview Notes

> **Assistant draft: owner to rewrite.** Written by an assistant as study notes, not by the owner. Replace it with your own explanation once you have re-derived the solution.

This note maps to `dailyTemperatures()` in [`index.ts`](./index.ts). Step through it in [`daily-temperatures-visualizer.html`](./daily-temperatures-visualizer.html). Tests: [`index.test.ts`](./index.test.ts).

**Problem:** for each day, how many days until a warmer one? Use `0` when none exists.

---

## 1. 30-Second Pitch

> "The brute force looks right from every day, O(n²). Instead I keep a **monotonic stack** of day indexes that are still waiting for a warmer day. Their temperatures fall from bottom to top. When today is warmer than the day on top, that day has found its answer, `today - thatDay`, so pop it. Repeat, then push today. Every index is pushed once and popped once, so **O(n) time, O(n) space**."

---

## 2. Walk-Through of the Code

1. `answer` starts as all `0`, which is already correct for days that never see a warmer one.
2. `stack` holds indexes, not temperatures. Indexes give both the temperature (`temps[i]`) and the distance (`i - top`).
3. The `while` loop pops while the top is **strictly colder** than today. The `>=` break means an equal temperature stays on the stack: equal is not warmer.
4. After the loop, push today.

---

## 3. Dry Run

`temps = [73, 74, 75, 71, 69, 72, 76, 73]`

| day | temp | pops (answer set)    | stack after (days) |
| --- | ---- | -------------------- | ------------------ |
| 0   | 73   |                      | 0                  |
| 1   | 74   | day 0 → 1            | 1                  |
| 2   | 75   | day 1 → 1            | 2                  |
| 3   | 71   |                      | 2, 3               |
| 4   | 69   |                      | 2, 3, 4            |
| 5   | 72   | day 4 → 1, day 3 → 2 | 2, 5               |
| 6   | 76   | day 5 → 1, day 2 → 4 | 6                  |
| 7   | 73   |                      | 6, 7               |

Result: `[1, 1, 4, 2, 1, 1, 0, 0]`.

---

## 4. Complexity

- **Time `O(n)`**: the inner `while` looks nested, but total pops across the whole run are at most `n`. This is amortised analysis.
- **Space `O(n)`**: a strictly falling input (`[60, 50, 40, 30]`) keeps every day on the stack.

---

## 5. Pitfalls

- **`>` vs `>=`** when comparing: popping on equal gives the wrong answer for `[50, 50, 60]`. Equal days must keep waiting.
- **Storing temperatures** instead of indexes, losing the distance.
- **Filling `answer` with `undefined`** instead of `0`.
- **Calling it O(n²)** because of the nested loop. Explain the amortised argument.
- **Scanning right to left** also works (with a stack of "next warmer" candidates) but is harder to explain.

---

## 6. Follow-Ups

1. **Next greater element I and II (circular):** same stack, loop twice for the circular case.
2. **Stock span, largest rectangle in histogram, trapping rain water:** all monotonic stack or its cousins.
3. **Constant extra space?** Possible by reusing `answer` as a jump table, scanning from the right.

---

> **Next:** compare with [Valid Parentheses](../valid-parentheses/valid-parentheses-approach.md), where the stack enforces nesting rather than ordering.

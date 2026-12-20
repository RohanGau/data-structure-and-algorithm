# Valid Parentheses (`isValid(s)`) — Interview Notes

> **Assistant draft: owner to rewrite.** Written by an assistant as study notes, not by the owner. Replace it with your own explanation once you have re-derived the solution.

This note maps to `isValid()` in [`index.ts`](./index.ts). Step through it in [`valid-parentheses-visualizer.html`](./valid-parentheses-visualizer.html). Tests: [`index.test.ts`](./index.test.ts).

**Problem:** given a string of `()[]{}`, return `true` when every bracket closes in the right order and nothing is left open.

---

## 1. 30-Second Pitch

> "Brackets nest, so the most recent opener must be the first one closed. That is last-in, first-out, so I use a stack. Push each opener. For each closer, pop and check that it is the matching opener. At the end the stack must be empty. **O(n) time, O(n) space.**"

---

## 2. Walk-Through of the Code

1. `pairs` maps each closer to its opener, so a character not in `pairs` is an opener.
2. Opener: `stack.push(ch)`.
3. Closer: `stack.pop() !== open` covers two failures at once. A wrong opener is a mismatch. An empty stack pops `undefined`, which never equals a bracket, so a stray closer like `"]"` fails too.
4. `return stack.length === 0` rejects leftovers such as `"(("`.

---

## 3. Dry Run

`s = "([)]"`

| char | action                       | stack          |
| ---- | ---------------------------- | -------------- |
| `(`  | push                         | `(`            |
| `[`  | push                         | `( [`          |
| `)`  | pop `[`, needs `(`, mismatch | return `false` |

---

## 4. Complexity

- **Time `O(n)`**: each character is pushed and popped at most once.
- **Space `O(n)`**: all openers, e.g. `"((((("`.

---

## 5. Pitfalls

- **Counting instead of a stack**: counters accept `"([)]"`. Order matters, so one counter per bracket type is not enough.
- **Forgetting the final empty check**: `"(("` never fails inside the loop.
- **Popping an empty stack**: in JS it returns `undefined`, which happens to be safe here. In other languages guard it.
- **Odd length** can return `false` early, a cheap optimisation.
- **Input outside the alphabet**: the current code treats any unknown character as an opener. Ask whether other characters can appear.

---

## 6. Follow-Ups

1. **Other characters mixed in?** Skip anything that is not a bracket.
2. **Return the index of the first error?** Store the index with each opener.
3. **Longest valid parentheses, minimum removals to make valid, generate parentheses:** harder variants of the same idea.
4. **Why not recursion?** It is the same stack, kept implicitly by the call stack.

---

> **Next:** [Daily Temperatures](../daily-temperatures/daily-temperatures-approach.md) uses a stack to remember _unfinished_ items too.

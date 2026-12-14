# Encode and Decode Strings (`encode(strs)` / `decode(s)`) — Tier-1 Interview Explanation Guide

This note maps to `encode()` and `decode()` in [`index.ts`](./index.ts) (LeetCode 271, a premium problem that is also in the NeetCode 150). Step through it live in [`encode-decode-visualizer.html`](./encode-decode-visualizer.html): it has a preset button for every test case and a **"Naive delimiter"** toggle that shows exactly how the obvious approach breaks. The tests live in [`index.test.ts`](./index.test.ts) (JS mirror: [`index.test.js`](./index.test.js)).

**Problem:** design an algorithm to encode a list of strings into a **single string**, and decode that single string back into the **exact original list**. `decode(encode(strs))` must equal `strs`.

**Constraints (from the problem):** `0 <= strs.length <= 200`, `0 <= strs[i].length <= 200`, and `strs[i]` may contain **any** of the 256 ASCII characters. `encode` and `decode` must be **stateless**: no instance variables, globals or static state may carry information between them (the encoded string is all `decode` gets). You are usually told not to use built-in serialization (`JSON.stringify`, etc.).

---

## 1. 30-Second Opening Pitch

> "A separator character can't work, because the strings can contain _any_ character, including my separator. So instead of marking where each string _ends_, I record how long it is. Each string becomes `<length>#<string>`, and I concatenate them. To decode, I read digits up to the first `#` to get the length, take exactly that many characters, and jump past them. I never search inside a payload, so a `#` or a digit in the data can't confuse me. That's **O(total characters)** time and space, handles the empty list and empty strings, and is stateless."

---

## 2. Clarifying Questions to Ask First

1. **What characters can the strings contain?** Any, so no character is safe as a delimiter. This one answer rules out the naive approach.
2. **Can strings be empty? Can the list be empty?** Yes to both, and `[]` and `[""]` must come back as different results.
3. **Must `encode` / `decode` be stateless?** Yes. State two things you _won't_ do: no shared map, no instance field.
4. **May I use `JSON.stringify` / `JSON.parse`?** Usually no (it's the "cheat" answer). Ask, and mention it as a one-line alternative if allowed.
5. **What does "length" mean for non-ASCII text?** In JS, `.length` counts UTF-16 code units, and `slice` uses the same unit, so the round trip is exact. If the encoded string crosses a language or wire boundary, count bytes instead (see follow-ups).

---

## 3. Why the Obvious Approach Fails

```ts
encode = (strs) => strs.join(',');
decode = (s) => s.split(',');
```

| Input          | Encoded    | Decoded         | Verdict                                   |
| -------------- | ---------- | --------------- | ----------------------------------------- |
| `["a,b", "c"]` | `a,b,c`    | `["a","b","c"]` | Wrong: 3 strings, not 2                   |
| `[]`           | `` (empty) | `[""]`          | Wrong: empty list became one empty string |
| `["", ""]`     | `,`        | `["",""]`       | Lucky                                     |

Picking a "weirder" delimiter (`#`, `\u0000`, `|||`) only moves the failure to inputs that contain it. Because **any** character may appear, **no delimiter alone is safe**. You need either escaping or a length.

---

## 4. Approaches (Know All, Implement the Best)

| Approach                                                      | Time     | Space | Verdict                                                                                                                                                                                    |
| ------------------------------------------------------------- | -------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Join / split on a delimiter**                               | O(m)     | O(m)  | Broken: delimiter can appear in the data                                                                                                                                                   |
| **Delimiter + escaping** (`#` becomes `\#`, `\` becomes `\\`) | O(m)     | O(m)  | Works if done perfectly, but fiddly: `decode` needs a character-by-character state machine, and `[]` vs `[""]` needs special handling. A quick regex version failed 4 tests in this suite. |
| **Length prefix** `<len>#<str>` (implemented)                 | **O(m)** | O(m)  | Simple, no escaping, handles every character                                                                                                                                               |
| **Fixed-width header** (`0002we0003say`)                      | O(m)     | O(m)  | Simplest decode, but caps string length (9999 here) and wastes space on short strings                                                                                                      |
| **`JSON.stringify` / `JSON.parse`**                           | O(m)     | O(m)  | Correct and one line, but typically disallowed as it skips the actual problem                                                                                                              |

`m` is the total number of characters across all strings.

---

## 5. Step-by-Step Walkthrough

```ts
export function encode(strs: string[]): string {
  const parts: string[] = [];
  for (const s of strs) {
    parts.push(`${s.length}#${s}`);
  }
  return parts.join('');
}

export function decode(s: string): string[] {
  const res: string[] = [];
  let i = 0;
  while (i < s.length) {
    const j = s.indexOf('#', i); // end of the length digits
    const len = Number(s.slice(i, j)); // how many chars to take
    res.push(s.slice(j + 1, j + 1 + len)); // the payload, copied as-is
    i = j + 1 + len; // jump past it
  }
  return res;
}
```

### `encode`

- Build pieces in an array and `join('')` once. Repeated `out += ...` is also fine in modern engines, but the array makes the O(m) cost obvious.
- Template literal `${s.length}#${s}` writes the length in decimal. It may have several digits (`12#abcdefghijkl`).

### `decode`: the invariant that makes it correct

At the top of every loop iteration, **`i` points at the first digit of a length**.

1. **`s.indexOf('#', i)`**: the first `#` at or after `i` ends the length. This is _guaranteed_ to be the right `#` because the characters between `i` and that `#` are digits, and digits are never `#`.
2. **`Number(s.slice(i, j))`**: parse the digits into `len`.
3. **`s.slice(j + 1, j + 1 + len)`**: take exactly `len` characters. Whatever they are (`#`, digits, commas, newlines), they are copied without being inspected.
4. **`i = j + 1 + len`**: jump to the start of the next length. This restores the invariant.

**Why a `#` or a digit inside a payload is harmless:** step 3 skips the payload by _position_, not by searching, so the next `indexOf('#', i)` always starts at a real length.

### Why `empty list` and `[""]` stay different

- `encode([])` is `""` (no pieces). `decode("")` never enters the loop, so it returns `[]`.
- `encode([""])` is `"0#"`. `decode("0#")` reads `len = 0`, pushes `""`, and returns `[""]`.

---

## 6. Dry-Run Trace (Use This on the Whiteboard)

Input: `["we", "say", ":", "yes"]`

**Encode:**

| String | Piece   |
| ------ | ------- |
| `we`   | `2#we`  |
| `say`  | `3#say` |
| `:`    | `1#:`   |
| `yes`  | `3#yes` |

Encoded: `2#we3#say1#:3#yes` (17 characters, indices `0..16`)

**Decode:**

| Loop | `i` | `j` (`indexOf('#', i)`) | `len` | Payload `slice(j+1, j+1+len)` | New `i` |
| ---- | --- | ----------------------- | ----- | ----------------------------- | ------- |
| 1    | 0   | 1                       | 2     | `we`                          | 4       |
| 2    | 4   | 5                       | 3     | `say`                         | 9       |
| 3    | 9   | 10                      | 1     | `:`                           | 12      |
| 4    | 12  | 13                      | 3     | `yes`                         | 17      |

`i = 17 = s.length`, so the loop stops. Result: `["we","say",":","yes"]`.

**A trickier one: `["a#b", "#"]`** encodes to `3#a#b1##`.

| Loop | `i` | `j` | `len` | Payload | New `i` |
| ---- | --- | --- | ----- | ------- | ------- |
| 1    | 0   | 1   | 3     | `a#b`   | 5       |
| 2    | 5   | 6   | 1     | `#`     | 8       |

The `#` at index 3 (inside `a#b`) is never found by `indexOf`, because `i` jumps from 0 straight to 5.

---

## 7. Complexity Analysis

- **Time: `O(m)`**: `encode` touches each character once. `decode` scans each length's digits plus one `slice` per string, and `indexOf` only looks at the few digit characters before the `#`, so total work is linear in the encoded length.
- **Space: `O(m)`**: the output (the encoded string, or the decoded list) is proportional to the input. No extra structure beyond that.

**Avoid the accidental O(m²):** repeatedly doing `s = s.slice(j + 1 + len)` to "consume" the string in `decode` copies the remainder every time. Keep an index `i` instead (as above). The performance test (50,000 strings) is there to catch this.

---

## 8. Test Case Catalogue

Every group is in [`index.test.ts`](./index.test.ts) and mirrored in [`index.test.js`](./index.test.js). The visualizer's preset buttons cover the same inputs.

| Group                 | Case                           | Example                                    | What it catches                                          |
| --------------------- | ------------------------------ | ------------------------------------------ | -------------------------------------------------------- |
| Examples              | Statement example 1            | `["neet","code","love","you"]`             | Baseline                                                 |
| Examples              | Statement example 2            | `["we","say",":","yes"]`                   | Baseline                                                 |
| Empty                 | Empty list                     | `[]`                                       | Loop must not run; result `[]` not `[""]`                |
| Empty                 | `decode("")`                   | `""`                                       | Same, from the decode side                               |
| Empty                 | One empty string               | `[""]`                                     | `[]` vs `[""]` must differ (`encode` outputs differ)     |
| Empty                 | Several empty strings          | `["",""]`, `["","",""]`                    | The count of empties is preserved                        |
| Empty                 | Empties mixed in               | `["","a",""]`, `["a","","b"]`              | Empties keep their position                              |
| Looks like the format | Contains `#`                   | `["a#b","#","##"]`                         | Using `indexOf('#')` from 0, or `split('#')`             |
| Looks like the format | Looks like a prefix            | `["3#abc","12#","5#"]`                     | Confusing payload with a real length                     |
| Looks like the format | Digits only                    | `["123","0","9876543210"]`                 | Number parsing greediness                                |
| Looks like the format | Lone `#` / digit               | `["#","1"]`                                | Tiny payloads                                            |
| Looks like the format | Looks fully encoded            | `["2#we3#say"]`                            | Payload that is itself valid encoding                    |
| Looks like the format | Common delimiters              | `["a,b",";","                              | x                                                        | ","a:b/c"]` | Any single-char delimiter scheme |
| Looks like the format | Encoded strings as data        | `[encode(["a","b"]), encode([""])]`        | Same as above, harder                                    |
| Looks like the format | Nested encoding                | `encode([encode(inner), "tail"])`          | Decoding twice recovers the inner list                   |
| Characters            | Spaces only                    | `[" ","   ","a b"]`                        | Trimming / whitespace splitting                          |
| Characters            | Tabs and newlines              | `["\t","x\ny","\r\n"]`                     | Line-based or `\s` splitting                             |
| Characters            | Null character                 | `["\0","a\0b"]`                            | C-style terminator thinking                              |
| Characters            | Accented / CJK / Cyrillic      | `["héllo","日本語"]`                       | Length unit mismatch                                     |
| Characters            | Emoji (surrogate pairs)        | `["😀","a😀b"]`                            | `.length` is 2 per emoji; `slice` must use the same unit |
| Characters            | Lone surrogate half            | `["\ud800"]`                               | Round trip stays exact by code unit                      |
| Characters            | All char codes 0 to 255        | one string and 256 strings                 | The problem's full ASCII range                           |
| Lengths               | Two-digit length               | `["abcdefghijkl","x"]`                     | Reading only one digit                                   |
| Lengths               | 10,000-character string        | `["x".repeat(10000),"y"]`                  | Fixed-width headers, 4-digit overflow                    |
| Lengths               | Every length 0 to 200          | 201 strings                                | Off-by-one at any length                                 |
| Lengths               | Long run of `#`                | `["#".repeat(150),"#"]`                    | Heavy delimiter density                                  |
| Properties            | Returns a string               |                                            | `encode` output type                                     |
| Properties            | Injective                      | 10 different lists, 10 different encodings | Two inputs sharing one encoding                          |
| Properties            | Order and duplicates preserved | `["c","a","b"]`, `["a","a","a"]`           | Sorting or de-duplicating                                |
| Properties            | Deterministic                  |                                            | Hidden randomness                                        |
| Properties            | Survives the wire              | `JSON.parse(JSON.stringify(enc))`          | Reliance on in-memory state                              |
| Properties            | Input not mutated              |                                            | Mutating `strs`                                          |
| Properties            | No shared state                | two encodings, decoded in swapped order    | Static or instance caches (violates "stateless")         |
| Random                | 200 seeded random lists        | alphabet `# 0 1 2 9 , space a \n`          | Anything the hand-written cases missed                   |
| Performance           | 50,000 strings                 | `item#<i>-zzz…`                            | O(m²) `decode` (under a 1 s budget)                      |

Run just this folder with `npx vitest run problems/arrays/encoded`. I also confirmed the suite has teeth: a naive `join`/`split` fails 9 of 36 tests and a quick escape-with-regex attempt fails 4.

---

## 9. Common Mistakes to Call Out Before the Interviewer Does

- **Using a delimiter alone** (`join(',')`): the data can contain it. This is the whole point of the problem.
- **`s.indexOf('#')` without the `i` argument**: after the first item it keeps finding the first `#` in the string.
- **`s.split('#')`**: splits inside payloads that contain `#`.
- **Off-by-one on the payload**: the payload starts at `j + 1` (after the `#`) and ends at `j + 1 + len` (exclusive).
- **Forgetting multi-digit lengths**: reading a single character as the length breaks at 10+.
- **Treating `[]` and `[""]` the same**: both can become `""` in a careless scheme.
- **Re-slicing the remainder** (`s = s.slice(...)`) in `decode`: turns O(m) into O(m²).
- **Keeping state** (a counter, a cache, a stored list) between `encode` and `decode`: explicitly not allowed.
- **Mixing length units**: computing the length in bytes but slicing in characters, or the reverse.

---

## 10. Common Tier-1 Follow-Up Questions

1. **What if the data is bytes or must cross a network boundary?**
   - Count **bytes**, not UTF-16 units, and use a fixed-width binary header (for example a 4-byte big-endian length) instead of decimal digits plus `#`. Then no scanning is needed at all: read 4 bytes, read that many bytes.
2. **Where does this pattern appear in real systems?**
   - It's the idea behind netstrings (`5:hello,`), Protocol Buffers' length-delimited fields, HTTP/1.1 chunked transfer encoding, and TLS record headers. Interviewers like hearing that this isn't just a puzzle.
3. **What if the input is untrusted?**
   - This `decode` trusts its input. Malformed text (missing `#`, a non-numeric length, a length past the end) silently produces garbage rather than an error. In production, validate: reject a missing `#`, a non-integer or negative length, and `j + 1 + len > s.length`, and throw.
4. **Can you decode as a stream?**
   - Yes: keep a small state (reading digits / reading payload with `remaining` count). It only ever needs the current length and how many payload characters are left.
5. **Can you do it without the `#`?**
   - Yes, with a fixed-width header (no scanning), at the cost of a hard cap on string length. Or with a variable-length integer (varint) header like Protocol Buffers.
6. **What if strings are enormous?**
   - Don't build a giant intermediate string; write each `<len>#<payload>` to a stream or buffer, and decode by seeking with the length rather than copying.
7. **What problems pair well with this?**
   - _Serialize and Deserialize Binary Tree_ (same stateless round-trip idea)
   - _Design HashMap / LRU Cache_ (data-structure design, same clarifying-question habit)
   - _Group Anagrams_ (the string key you build for each group is a small encoding problem)

---

> **Back to:** [`../top-k-element/top-k-frequent-approach.md`](../top-k-element/top-k-frequent-approach.md) for the previous array problem. Once you can explain the length-prefix scheme cold, try writing the fixed-width binary-header variant from follow-up 1.

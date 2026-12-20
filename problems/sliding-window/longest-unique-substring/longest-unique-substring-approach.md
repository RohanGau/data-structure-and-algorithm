# Longest Substring Without Repeating Characters (`lengthOfLongestSubstring(s)`) — Interview Notes

> **Assistant draft: owner to rewrite.** Written by an assistant as study notes, not by the owner. Replace it with your own explanation once you have re-derived the solution.

This note maps to `lengthOfLongestSubstring()` in [`index.ts`](./index.ts). Step through it in [`longest-unique-substring-visualizer.html`](./longest-unique-substring-visualizer.html). Tests: [`index.test.ts`](./index.test.ts).

**Problem:** return the length of the longest substring with no repeated character.

---

## 1. 30-Second Pitch

> "I keep a window `[start, end]` that never contains a repeat. I move `end` one character at a time. If the new character was last seen at an index inside the window, I move `start` to just after that index. A map of last-seen indexes lets `start` jump instead of crawl, so each character is handled once: **O(n) time, O(min(n, alphabet)) space**."

---

## 2. Approaches

| Approach                             | Time     | Space       | Notes                                  |
| ------------------------------------ | -------- | ----------- | -------------------------------------- |
| All substrings + check               | O(n³)    | O(n)        | Only to explain the problem            |
| Window + `Set`, shrink one by one    | O(n)     | O(alphabet) | Each character enters and leaves once  |
| Window + last-seen `Map` (this code) | **O(n)** | O(alphabet) | `start` jumps straight past the repeat |

---

## 3. Walk-Through of the Code

1. `lastSeen` maps a character to the latest index where it appeared.
2. For each `end`, look up `prev = lastSeen.get(ch)`.
3. `prev !== undefined && prev >= start` means the repeat is **inside** the window, so `start = prev + 1`.
4. Always update `lastSeen` to the new index, then `best = max(best, end - start + 1)`.

---

## 4. Dry Run: the `prev >= start` trap

`s = "abba"`

| end | char | prev | start | window | best |
| --- | ---- | ---- | ----- | ------ | ---- |
| 0   | a    | none | 0     | `a`    | 1    |
| 1   | b    | none | 0     | `ab`   | 2    |
| 2   | b    | 1    | 2     | `b`    | 2    |
| 3   | a    | 0    | 2     | `ba`   | 2    |

At `end = 3`, `a` was seen at index 0, but `start` is already 2, so that entry is **stale**. Without the `prev >= start` guard, `start` would move backwards to 1 and the window would wrongly include the repeated `b`.

---

## 5. Complexity

- **Time `O(n)`**: `end` moves `n` times; `start` never moves backwards.
- **Space `O(min(n, a))`** for alphabet size `a`.

---

## 6. Pitfalls

- **Missing the stale-index guard** (above). `"abba"` and `"tmmzuxt"` expose it.
- **Off-by-one**: length is `end - start + 1`; `start` becomes `prev + 1`, not `prev`.
- **Returning the window start** or the substring instead of its length.
- **Empty string** should return `0`; `best` starting at `0` handles it.
- **UTF-16**: `charAt` splits characters outside the basic plane. Fine for the usual constraints; mention it.

---

## 7. Follow-Ups

1. **Return the substring itself?** Remember `start` when `best` improves (the visualizer shows it).
2. **At most k distinct characters; longest repeating character replacement; minimum window substring:** same window, different shrink condition.
3. **Fixed alphabet?** Replace the `Map` with an array of 128 or 256 slots for speed.

---

> **Next:** the shrinking-range idea reappears in [Binary Search](../../binary-search/binary-search/binary-search-approach.md).

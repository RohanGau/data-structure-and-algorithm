# Group Anagrams (`groupAnagrams(words)`) — Interview Notes

> **Assistant draft: owner to rewrite.** Written by an assistant as study notes, not by the owner. Replace it with your own explanation once you have re-derived the solution.

This note maps to `groupAnagrams()` in [`index.ts`](./index.ts). Step through it in [`group-anagrams-visualizer.html`](./group-anagrams-visualizer.html). Tests: [`index.test.ts`](./index.test.ts).

**Problem:** group words that are anagrams of each other. Group order and order inside a group do not matter.

---

## 1. 30-Second Pitch

> "Anagrams share the same letter counts. So I turn each word into a canonical key and use a hash map from key to the list of words. The key here is the 26 letter counts joined into a string, built in O(k) per word, so **O(n·k) total**. Sorting each word's letters is a simpler key but costs O(k log k) per word."

---

## 2. Choosing the Key

| Key               | Cost per word | Notes                                                 |
| ----------------- | ------------- | ----------------------------------------------------- |
| Sorted letters    | O(k log k)    | Shortest code, works for any characters               |
| 26 counts joined  | **O(k)**      | This code. Assumes lowercase `a-z`; needs a separator |
| Product of primes | O(k)          | Cute, but overflows quickly. Avoid                    |

The separator matters: joining counts without `,` would make `1,11` and `11,1` collide as `111`.

---

## 3. Walk-Through of the Code

1. `groups` is a `Map<string, string[]>`.
2. For each word, a fresh 26-slot count array; `charCodeAt(0) - 97` maps `a` to slot 0.
3. `counts.join(',')` is the key.
4. Existing bucket: push. Otherwise create it with `[word]`.
5. `[...groups.values()]` returns groups in order of first appearance, because a `Map` keeps insertion order.

---

## 4. Dry Run

`["eat", "tea", "tan", "ate", "nat", "bat"]`

| word | key (letters:count) | bucket after      |
| ---- | ------------------- | ----------------- |
| eat  | a1 e1 t1            | new: `[eat]`      |
| tea  | a1 e1 t1            | `[eat, tea]`      |
| tan  | a1 n1 t1            | new: `[tan]`      |
| ate  | a1 e1 t1            | `[eat, tea, ate]` |
| nat  | a1 n1 t1            | `[tan, nat]`      |
| bat  | a1 b1 t1            | new: `[bat]`      |

---

## 5. Complexity

- **Time `O(n·k)`** for `n` words of length up to `k`. Joining 26 counts is a constant per word.
- **Space `O(n·k)`**: the output stores every word; the keys add a constant 26 numbers per group.

---

## 6. Pitfalls

- **Shared count array**: create it _inside_ the word loop. Reusing one array merges everything.
- **Key without a separator**, as above.
- **Empty string**: all counts are zero, so `""` forms its own group. Check it is tested.
- **Uppercase or non-ASCII input** gives a negative or out-of-range index. State the assumption, or fall back to sorted letters.
- **Using an object, not a `Map`**, risks prototype keys such as `constructor` when keys are words.

---

## 7. Follow-Ups

1. **Unicode input?** Use sorted code points as the key, or a `Map` of character to count.
2. **Streaming words?** The map already works online.
3. **Valid anagram, find all anagrams in a string:** a single count array plus a sliding window.

---

> **Next:** the same "remember what I have seen" idea in [Two Sum](../../arrays/two-sum-approach.md).

/**
 * Encode and Decode Strings.
 *
 * encode: turn a list of strings into ONE string.
 * decode: turn that string back into the exact original list.
 *
 * Length-prefix scheme: each string becomes `<length>#<string>`.
 *   ["we", "say", ":", "yes"]  ->  "2#we3#say1#:3#yes"
 *
 * Works for ANY characters (including '#', digits, commas, empty strings), because
 * decode never searches inside a payload: it reads the length, then jumps over it.
 *
 * O(total characters) time and space. Lengths are JS string lengths (UTF-16 code
 * units), the same unit decode slices with, so the round trip is exact.
 * See encode-decode-approach.md for the walkthrough and alternatives.
 */

/**
 * @param {string[]} strs
 * @returns {string}
 */
export function encode(strs) {
  const parts = [];
  for (const s of strs) {
    parts.push(`${s.length}#${s}`);
  }
  return parts.join('');
}

/**
 * @param {string} s
 * @returns {string[]}
 */
export function decode(s) {
  const res = [];
  let i = 0;
  while (i < s.length) {
    // The first '#' at or after i ends the length digits (digits never contain '#').
    const j = s.indexOf('#', i);
    const len = Number(s.slice(i, j));
    // Take exactly len characters; a '#' inside the payload is never scanned.
    res.push(s.slice(j + 1, j + 1 + len));
    i = j + 1 + len;
  }
  return res;
}

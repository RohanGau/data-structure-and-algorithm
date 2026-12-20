/** Group Anagrams: bucket words by letter-count key. O(n * k) time for n words of length k. */
export function groupAnagrams(words: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const word of words) {
    const counts: number[] = new Array<number>(26).fill(0);
    for (const ch of word) {
      const idx = ch.charCodeAt(0) - 97;
      counts[idx] = (counts[idx] ?? 0) + 1;
    }
    const key = counts.join(',');
    const bucket = groups.get(key);
    if (bucket) bucket.push(word);
    else groups.set(key, [word]);
  }
  return [...groups.values()];
}

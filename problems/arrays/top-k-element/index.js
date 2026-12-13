/**
 * Top K Frequent Elements: return the k most frequent values in nums (any order).
 *
 * Bucket sort: O(n) time, O(n) space.
 * See top-k-frequent-approach.md for the walkthrough and alternatives (sort, min-heap).
 *
 * @param {number[]} nums
 * @param {number} k
 * @returns {number[]}
 */
export function topKFrequent(nums, k) {
  // 1. Count how often each value appears.
  const freq = new Map();
  for (const num of nums) {
    freq.set(num, (freq.get(num) ?? 0) + 1);
  }

  // 2. Bucket values by frequency. A value can appear at most nums.length times,
  //    so index = frequency needs nums.length + 1 slots (index 0 is unused).
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [num, count] of freq) {
    buckets[count].push(num);
  }

  // 3. Walk from the highest frequency down and stop once we have k values.
  const result = [];
  for (let f = buckets.length - 1; f > 0 && result.length < k; f--) {
    for (const num of buckets[f]) {
      result.push(num);
      if (result.length === k) return result;
    }
  }
  return result;
}

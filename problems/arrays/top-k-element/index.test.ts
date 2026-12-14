import { describe, it, expect } from 'vitest';
import { topKFrequent } from './index.ts';

// The answer may be returned in any order, so compare sorted copies.
const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);

describe('topKFrequent', () => {
  describe('examples from the problem statement', () => {
    it('[1,1,1,2,2,3], k=2 -> [1,2]', () => {
      expect(sorted(topKFrequent([1, 1, 1, 2, 2, 3], 2))).toEqual([1, 2]);
    });

    it('[1], k=1 -> [1]', () => {
      expect(topKFrequent([1], 1)).toEqual([1]);
    });
  });

  describe('typical inputs', () => {
    it.each<[string, number[], number, number[]]>([
      ['k = 1, single clear winner', [4, 4, 4, 6, 6, 7], 1, [4]],
      ['winner appears at the end of the array', [7, 8, 8, 9, 9, 9], 2, [8, 9]],
      ['duplicates are interleaved, not adjacent', [3, 1, 3, 2, 1, 3], 2, [1, 3]],
      ['large gap between frequencies', [1, 1, 1, 1, 2, 2, 3], 2, [1, 2]],
      ['three distinct frequencies, k = 2', [5, 5, 5, 6, 6, 7, 8, 8, 8, 8], 2, [5, 8]],
    ])('%s', (_name, nums, k, expected) => {
      expect(sorted(topKFrequent(nums, k))).toEqual(expected);
    });
  });

  describe('edge cases', () => {
    it.each<[string, number[], number, number[]]>([
      ['every element is the same, k = 1', [5, 5, 5, 5], 1, [5]],
      ['k equals the number of distinct values (all unique)', [3, 1, 2], 3, [1, 2, 3]],
      [
        'k equals the number of distinct values (mixed counts)',
        [1, 1, 1, 1, 2, 2, 3],
        3,
        [1, 2, 3],
      ],
      ['two elements, k = 2', [1, 2], 2, [1, 2]],
      ['negative numbers', [-1, -1, -2, -2, -2, 3], 2, [-2, -1]],
      ['zero is treated as a normal value', [0, 0, 0, 1, 1, 2], 2, [0, 1]],
      ['mix of negative, zero and positive', [-5, 0, 0, 5, 5, 5, -5, -5, -5], 2, [-5, 5]],
      [
        'values at the problem bounds (±10^4)',
        [10000, 10000, -10000, -10000, -10000, 0],
        2,
        [-10000, 10000],
      ],
    ])('%s', (_name, nums, k, expected) => {
      expect(sorted(topKFrequent(nums, k))).toEqual(expected);
    });

    it('ties among the top-k values: all tied values are returned when k covers them', () => {
      // 3 and 4 both appear twice, 1 and 2 once. k = 2 must be exactly {3, 4}.
      expect(sorted(topKFrequent([1, 2, 3, 3, 4, 4], 2))).toEqual([3, 4]);
    });

    it('ties below the cutoff do not leak in', () => {
      // 9 appears 3x. 1, 2 and 3 appear once each. k = 1 must be exactly [9].
      expect(topKFrequent([9, 9, 9, 1, 2, 3], 1)).toEqual([9]);
    });
  });

  describe('result properties', () => {
    const nums = [2, 2, 2, 5, 5, 8, 8, 8, 8, 1];

    it('returns exactly k elements', () => {
      for (const k of [1, 2, 3, 4]) {
        expect(topKFrequent(nums, k)).toHaveLength(k);
      }
    });

    it('returns no duplicates', () => {
      const result = topKFrequent(nums, 3);
      expect(new Set(result).size).toBe(result.length);
    });

    it('only returns values that exist in the input', () => {
      const present = new Set(nums);
      for (const v of topKFrequent(nums, 3)) expect(present.has(v)).toBe(true);
    });

    it('does not mutate the input array', () => {
      const input = [1, 1, 1, 2, 2, 3];
      const copy = [...input];
      topKFrequent(input, 2);
      expect(input).toEqual(copy);
    });

    it('is deterministic: same input gives the same set', () => {
      expect(sorted(topKFrequent(nums, 2))).toEqual(sorted(topKFrequent(nums, 2)));
    });

    it('k = 1 .. d returns a growing prefix of the frequency ranking', () => {
      // frequencies: 8 -> 4, 2 -> 3, 5 -> 2, 1 -> 1
      expect(sorted(topKFrequent(nums, 1))).toEqual([8]);
      expect(sorted(topKFrequent(nums, 2))).toEqual([2, 8]);
      expect(sorted(topKFrequent(nums, 3))).toEqual([2, 5, 8]);
      expect(sorted(topKFrequent(nums, 4))).toEqual([1, 2, 5, 8]);
    });
  });

  describe('performance', () => {
    it('handles ~10^5 elements quickly (target O(n) or O(n log k), not O(n^2))', () => {
      // value v appears (v + 1) times for v in 0..440, ~97k elements in total.
      const nums: number[] = [];
      for (let v = 0; v <= 440; v++) {
        for (let c = 0; c <= v; c++) nums.push(v);
      }
      // Deterministic shuffle so equal values are not adjacent.
      let seed = 12345;
      for (let i = nums.length - 1; i > 0; i--) {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        const j = seed % (i + 1);
        [nums[i], nums[j]] = [nums[j]!, nums[i]!];
      }

      const start = performance.now();
      const result = topKFrequent(nums, 5);
      const elapsed = performance.now() - start;

      expect(sorted(result)).toEqual([436, 437, 438, 439, 440]);
      expect(elapsed).toBeLessThan(1000);
    });
  });
});

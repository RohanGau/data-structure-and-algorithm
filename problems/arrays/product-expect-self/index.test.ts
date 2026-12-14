import { describe, it, expect } from 'vitest';
import { productExceptSelf } from './index.ts';

// In JS, 0 * -1 is -0, and toEqual distinguishes -0 from 0. Adding 0 turns -0 into 0,
// so a correct "0" never fails a test just because of its sign bit.
const norm = (xs: number[]) => xs.map((x) => x + 0);

// Slow-but-obviously-correct oracle for the randomized tests.
const brute = (nums: number[]) =>
  nums.map((_, i) => nums.reduce((acc, v, j) => (j === i ? acc : acc * v), 1));

describe('productExceptSelf', () => {
  describe('examples from the problem statement', () => {
    it('[1,2,3,4] -> [24,12,8,6]', () => {
      expect(norm(productExceptSelf([1, 2, 3, 4]))).toEqual([24, 12, 8, 6]);
    });

    it('[-1,1,0,-3,3] -> [0,0,9,0,0]', () => {
      expect(norm(productExceptSelf([-1, 1, 0, -3, 3]))).toEqual([0, 0, 9, 0, 0]);
    });
  });

  describe('typical inputs', () => {
    it.each<[string, number[], number[]]>([
      ['minimum length (2 elements)', [2, 3], [3, 2]],
      ['all ones', [1, 1, 1, 1], [1, 1, 1, 1]],
      ['all the same value', [2, 2, 2], [4, 4, 4]],
      ['ascending', [1, 2, 3], [6, 3, 2]],
      ['descending', [3, 2, 1], [2, 3, 6]],
      ['one large value among small ones', [1, 1, 10, 1], [10, 10, 1, 10]],
      [
        '1 through 10',
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        [3628800, 1814400, 1209600, 907200, 725760, 604800, 518400, 453600, 403200, 362880],
      ],
      [
        'six equal factors at the bound (30^5 each)',
        [30, 30, 30, 30, 30, 30],
        [24300000, 24300000, 24300000, 24300000, 24300000, 24300000],
      ],
    ])('%s', (_name, nums, expected) => {
      expect(norm(productExceptSelf(nums))).toEqual(expected);
    });
  });

  describe('zeros (the classic trap)', () => {
    it.each<[string, number[], number[]]>([
      ['exactly one zero in the middle', [1, 2, 0, 4], [0, 0, 8, 0]],
      ['one zero at the start', [0, 2, 3], [6, 0, 0]],
      ['one zero at the end', [2, 3, 0], [0, 0, 6]],
      ['one zero, two elements', [0, 5], [5, 0]],
      ['one zero, two elements (reversed)', [5, 0], [0, 5]],
      ['two zeros: everything becomes 0', [0, 0, 3], [0, 0, 0]],
      ['two zeros at both ends', [0, 1, 2, 0], [0, 0, 0, 0]],
      ['all zeros', [0, 0, 0, 0], [0, 0, 0, 0]],
      ['one zero among negatives', [-2, 0, -3], [0, 6, 0]],
    ])('%s', (_name, nums, expected) => {
      expect(norm(productExceptSelf(nums))).toEqual(expected);
    });

    it('never produces NaN or Infinity (a division solution would: 0 / 0)', () => {
      for (const nums of [
        [1, 2, 0, 4],
        [0, 0, 3],
        [0, 5],
        [0, 0, 0],
      ]) {
        for (const v of productExceptSelf(nums)) {
          expect(Number.isFinite(v)).toBe(true);
        }
      }
    });

    it('the single non-zero answer sits at the index of the only zero', () => {
      const result = norm(productExceptSelf([4, 0, 5, 6]));
      expect(result).toEqual([0, 120, 0, 0]);
    });
  });

  describe('negative numbers', () => {
    it.each<[string, number[], number[]]>([
      ['all negative (odd count)', [-1, -2, -3], [6, 3, 2]],
      ['all negative (even count)', [-1, -2, -3, -4], [-24, -12, -8, -6]],
      ['one negative, one positive', [-2, 3], [3, -2]],
      ['two negatives', [-1, -1], [-1, -1]],
      ['mixed signs', [2, -3, 4], [-12, 8, -6]],
      ['one negative among positives', [-1, 2, 3, 4], [24, -12, -8, -6]],
      ['alternating 1 and -1', [1, -1, 1, -1], [1, -1, 1, -1]],
      ['bounds: -30 and 30 alternating', [-30, 30, -30, 30], [-27000, 27000, -27000, 27000]],
    ])('%s', (_name, nums, expected) => {
      expect(norm(productExceptSelf(nums))).toEqual(expected);
    });
  });

  describe('result properties', () => {
    const nums = [3, -1, 4, 2, 5];

    it('returns an array of the same length', () => {
      expect(productExceptSelf(nums)).toHaveLength(nums.length);
    });

    it('does not mutate the input array', () => {
      const input = [1, 2, 3, 4];
      const copy = [...input];
      productExceptSelf(input);
      expect(input).toEqual(copy);
    });

    it('returns a new array, not the input', () => {
      const input = [1, 2, 3, 4];
      expect(productExceptSelf(input)).not.toBe(input);
    });

    it('result[i] * nums[i] equals the total product (when nothing is zero)', () => {
      const total = nums.reduce((a, b) => a * b, 1);
      const result = productExceptSelf(nums);
      result.forEach((r, i) => expect(r * nums[i]!).toBe(total));
    });

    it('calling it twice gives the same answer (no leaked state)', () => {
      expect(norm(productExceptSelf(nums))).toEqual(norm(productExceptSelf(nums)));
    });

    it('matches the brute-force answer on the fixed examples', () => {
      for (const input of [[1, 2, 3, 4], [-1, 1, 0, -3, 3], [5, 0], [0, 0, 7], nums]) {
        expect(norm(productExceptSelf(input))).toEqual(norm(brute(input)));
      }
    });
  });

  describe('randomized (deterministic seed)', () => {
    it('300 random arrays with values in -5..5 (zeros included) match brute force', () => {
      let seed = 4242;
      const next = (n: number) => {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        return seed % n;
      };

      for (let t = 0; t < 300; t++) {
        const length = 2 + next(7); // 2..8
        const nums: number[] = [];
        for (let i = 0; i < length; i++) nums.push(next(11) - 5);
        expect(norm(productExceptSelf(nums))).toEqual(norm(brute(nums)));
      }
    });
  });

  describe('performance', () => {
    // Values are +/-1 so no intermediate product overflows a double, but n = 10^5
    // would take ~10^10 steps for an O(n^2) solution.
    const makeSigns = (n: number) => {
      let seed = 99;
      const out: number[] = [];
      for (let i = 0; i < n; i++) {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        out.push(seed % 2 === 0 ? 1 : -1);
      }
      return out;
    };

    it('handles 10^5 elements quickly (target O(n))', () => {
      const nums = makeSigns(100000);
      const total = nums.reduce((a, b) => a * b, 1);

      const start = performance.now();
      const result = productExceptSelf(nums);
      const elapsed = performance.now() - start;

      // nums[i] is +/-1, so 1 / nums[i] === nums[i] and answer[i] === total * nums[i].
      expect(result).toHaveLength(100000);
      for (let i = 0; i < nums.length; i += 997) {
        expect(result[i]).toBe(total * nums[i]!);
      }
      expect(elapsed).toBeLessThan(1000);
    });

    it('10^5 elements with a single zero: only that index is non-zero', () => {
      const nums = makeSigns(100000);
      nums[54321] = 0;
      const product = nums.reduce((a, v, i) => (i === 54321 ? a : a * v), 1);

      const result = norm(productExceptSelf(nums));
      expect(result[54321]).toBe(product);
      expect(result.filter((v) => v !== 0)).toHaveLength(product === 0 ? 0 : 1);
    });
  });
});

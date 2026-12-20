import { describe, it, expect } from 'vitest';
import { searchRotated } from './index.js';

describe('searchRotated', () => {
  const nums = [4, 5, 6, 7, 0, 1, 2];
  it('finds every element', () => {
    nums.forEach((n, i) => expect(searchRotated(nums, n)).toBe(i));
  });
  it('returns -1 when missing', () => expect(searchRotated(nums, 3)).toBe(-1));
  it('handles empty input', () => expect(searchRotated([], 1)).toBe(-1));
  it('handles one element', () => {
    expect(searchRotated([1], 1)).toBe(0);
    expect(searchRotated([1], 0)).toBe(-1);
  });
  it('handles an unrotated array', () => {
    expect(searchRotated([1, 2, 3, 4], 3)).toBe(2);
  });
  it('handles two elements rotated', () => {
    expect(searchRotated([3, 1], 1)).toBe(1);
    expect(searchRotated([3, 1], 3)).toBe(0);
  });
});

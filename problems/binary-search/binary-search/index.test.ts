import { describe, it, expect } from 'vitest';
import { search } from './index.ts';

describe('search', () => {
  const nums = [-1, 0, 3, 5, 9, 12];
  it('finds a middle value', () => expect(search(nums, 5)).toBe(3));
  it('finds the first value', () => expect(search(nums, -1)).toBe(0));
  it('finds the last value', () => expect(search(nums, 12)).toBe(5));
  it('returns -1 when missing', () => expect(search(nums, 2)).toBe(-1));
  it('returns -1 below the range', () => expect(search(nums, -5)).toBe(-1));
  it('returns -1 above the range', () => expect(search(nums, 100)).toBe(-1));
  it('handles empty input', () => expect(search([], 1)).toBe(-1));
  it('handles one element', () => {
    expect(search([4], 4)).toBe(0);
    expect(search([4], 5)).toBe(-1);
  });
});

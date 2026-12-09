import { describe, it, expect } from 'vitest';
import { twoSum } from './twoSum.ts';

describe('twoSum', () => {
  it.each<[number[], number, number[]]>([
    [[2, 7, 11, 15], 9, [0, 1]],
    [[3, 2, 4], 6, [1, 2]],
    [[3, 3], 6, [0, 1]],
    [[-1, -2, -3, -4], -6, [1, 3]],
  ])('twoSum(%j, %i) -> %j', (nums, target, expected) => {
    expect(twoSum(nums, target).sort((a, b) => a - b)).toEqual(expected);
  });

  it('returns [] when no pair exists', () => {
    expect(twoSum([1, 2], 10)).toEqual([]);
  });
});

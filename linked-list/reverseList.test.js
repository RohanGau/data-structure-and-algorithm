import { describe, it, expect } from 'vitest';
import { reverseList, fromArray, toArray } from './reverseList.js';

describe('reverseList', () => {
  it.each([
    [[1, 2, 3, 4, 5], [5, 4, 3, 2, 1]],
    [[1, 2], [2, 1]],
    [[1], [1]],
    [[], []],
  ])('%j -> %j', (input, expected) => {
    expect(toArray(reverseList(fromArray(input)))).toEqual(expected);
  });
});

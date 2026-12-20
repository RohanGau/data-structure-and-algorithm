import { describe, it, expect } from 'vitest';
import { dailyTemperatures } from './index.ts';

describe('dailyTemperatures', () => {
  it('handles the classic example', () => {
    expect(dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73])).toEqual([1, 1, 4, 2, 1, 1, 0, 0]);
  });
  it('returns empty for empty input', () => expect(dailyTemperatures([])).toEqual([]));
  it('returns [0] for one day', () => expect(dailyTemperatures([50])).toEqual([0]));
  it('returns zeros when temperatures only fall', () => {
    expect(dailyTemperatures([90, 80, 70])).toEqual([0, 0, 0]);
  });
  it('returns ones when temperatures only rise', () => {
    expect(dailyTemperatures([30, 40, 50, 60])).toEqual([1, 1, 1, 0]);
  });
  it('treats equal temperatures as not warmer', () => {
    expect(dailyTemperatures([60, 60, 60])).toEqual([0, 0, 0]);
  });
});

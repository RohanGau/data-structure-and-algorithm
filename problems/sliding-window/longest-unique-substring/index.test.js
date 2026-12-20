import { describe, it, expect } from 'vitest';
import { lengthOfLongestSubstring } from './index.js';

describe('lengthOfLongestSubstring', () => {
  it('handles abcabcbb', () => expect(lengthOfLongestSubstring('abcabcbb')).toBe(3));
  it('handles all same', () => expect(lengthOfLongestSubstring('bbbbb')).toBe(1));
  it('handles pwwkew', () => expect(lengthOfLongestSubstring('pwwkew')).toBe(3));
  it('handles empty', () => expect(lengthOfLongestSubstring('')).toBe(0));
  it('handles one char', () => expect(lengthOfLongestSubstring('a')).toBe(1));
  it('does not move the window back (abba)', () => {
    expect(lengthOfLongestSubstring('abba')).toBe(2);
  });
  it('handles all unique', () => expect(lengthOfLongestSubstring('abcdef')).toBe(6));
  it('counts spaces and symbols', () => expect(lengthOfLongestSubstring('a b a')).toBe(3));
});

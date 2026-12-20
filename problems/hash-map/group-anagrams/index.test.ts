import { describe, it, expect } from 'vitest';
import { groupAnagrams } from './index.ts';

const normalize = (groups: string[][]): string[][] =>
  groups.map((g) => [...g].sort()).sort((a, b) => (a[0] as string).localeCompare(b[0] as string));

describe('groupAnagrams', () => {
  it('groups the classic example', () => {
    const result = groupAnagrams(['eat', 'tea', 'tan', 'ate', 'nat', 'bat']);
    expect(normalize(result)).toEqual([['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']]);
  });
  it('returns empty for empty input', () => expect(groupAnagrams([])).toEqual([]));
  it('keeps the empty string in its own group', () => expect(groupAnagrams([''])).toEqual([['']]));
  it('keeps a single word', () => expect(groupAnagrams(['a'])).toEqual([['a']]));
  it('keeps duplicates together', () => {
    expect(normalize(groupAnagrams(['ab', 'ba', 'ab']))).toEqual([['ab', 'ab', 'ba']]);
  });
  it('does not merge words with different counts', () => {
    expect(normalize(groupAnagrams(['aab', 'abb']))).toEqual([['aab'], ['abb']]);
  });
});

import { describe, it, expect } from 'vitest';
import { isValid } from './index.ts';

describe('isValid', () => {
  it('accepts an empty string', () => expect(isValid('')).toBe(true));
  it('accepts simple pairs', () => {
    expect(isValid('()')).toBe(true);
    expect(isValid('()[]{}')).toBe(true);
  });
  it('accepts nesting', () => expect(isValid('{[()]}')).toBe(true));
  it('rejects mismatched types', () => expect(isValid('(]')).toBe(false));
  it('rejects wrong order', () => expect(isValid('([)]')).toBe(false));
  it('rejects a lone opener', () => expect(isValid('(')).toBe(false));
  it('rejects a lone closer', () => expect(isValid(')')).toBe(false));
  it('rejects extra openers at the end', () => expect(isValid('(()')).toBe(false));
});

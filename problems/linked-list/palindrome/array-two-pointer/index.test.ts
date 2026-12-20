import { describe, it, expect } from 'vitest';
import { LinkedList } from './index.ts';

function buildList<T>(values: T[]): LinkedList<T> {
  const list = new LinkedList<T>();
  for (const v of values) list.append(v);
  return list;
}

function toArray<T>(list: LinkedList<T>): T[] {
  const out: T[] = [];
  let curr = list.head;
  while (curr !== null) {
    out.push(curr.value);
    curr = curr.next;
  }
  return out;
}

describe('isPalindrome (array + two pointer)', () => {
  it('treats an empty list as a palindrome', () => {
    expect(buildList([]).isPalindrome()).toBe(true);
  });

  it('treats a single node as a palindrome', () => {
    expect(buildList([7]).isPalindrome()).toBe(true);
  });

  it('accepts an even-length palindrome', () => {
    expect(buildList([1, 2, 2, 1]).isPalindrome()).toBe(true);
  });

  it('accepts an odd-length palindrome', () => {
    expect(buildList([10, 20, 30, 20, 10]).isPalindrome()).toBe(true);
  });

  it('accepts two equal nodes', () => {
    expect(buildList([5, 5]).isPalindrome()).toBe(true);
  });

  it('rejects two different nodes', () => {
    expect(buildList([1, 2]).isPalindrome()).toBe(false);
  });

  it('rejects an even-length non-palindrome', () => {
    expect(buildList([1, 2, 3, 4]).isPalindrome()).toBe(false);
  });

  it('rejects an odd-length non-palindrome', () => {
    expect(buildList([1, 2, 3, 4, 5]).isPalindrome()).toBe(false);
  });

  it('rejects when only the middle pair differs', () => {
    expect(buildList([1, 2, 3, 2, 2, 1]).isPalindrome()).toBe(false);
  });

  it('works with strings', () => {
    expect(buildList(['r', 'a', 'c', 'e', 'c', 'a', 'r']).isPalindrome()).toBe(true);
    expect(buildList(['a', 'b']).isPalindrome()).toBe(false);
  });

  it('leaves the list unchanged', () => {
    const values = [1, 2, 3, 2, 1];
    const list = buildList(values);
    list.isPalindrome();
    expect(toArray(list)).toEqual(values);
    const even = buildList([1, 2, 3, 4]);
    even.isPalindrome();
    expect(toArray(even)).toEqual([1, 2, 3, 4]);
  });

  it('gives the same answer when called twice', () => {
    const list = buildList([1, 2, 1]);
    expect(list.isPalindrome()).toBe(true);
    expect(list.isPalindrome()).toBe(true);
  });
});

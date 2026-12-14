import { describe, it, expect, beforeEach } from 'vitest';
import { LinkedList } from './recursiveReversal.ts';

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

describe('recursiveReversal — LinkedList.reverse()', () => {
  let list: LinkedList<number>;

  beforeEach(() => {
    list = new LinkedList<number>();
  });

  it('builds a list cleanly with append', () => {
    const l = buildList([10, 20, 30]);
    expect(toArray(l)).toEqual([10, 20, 30]);
    expect(l.head?.value).toBe(10);
    expect(l.tail?.value).toBe(30);
    expect(l.length).toBe(3);
  });

  it('handles an empty list without throwing', () => {
    list.reverse();
    expect(toArray(list)).toEqual([]);
    expect(list.head).toBeNull();
    expect(list.tail).toBeNull();
    expect(list.length).toBe(0);
  });

  it.each<[number[], number[]]>([
    [[1], [1]],
    [
      [1, 2],
      [2, 1],
    ],
    [
      [1, 2, 3],
      [3, 2, 1],
    ],
    [
      [1, 2, 3, 4, 5],
      [5, 4, 3, 2, 1],
    ],
    [
      [10, 20, 30, 40, 50, 60],
      [60, 50, 40, 30, 20, 10],
    ],
  ])('reverses %j -> %j', (input, expected) => {
    const l = buildList(input);
    l.reverse();
    expect(toArray(l)).toEqual(expected);
    expect(l.length).toBe(expected.length);
    expect(l.head?.value ?? null).toBe(expected[0] ?? null);
    expect(l.tail?.value ?? null).toBe(expected[expected.length - 1] ?? null);
    expect(l.tail?.next).toBeNull();
  });

  it('keeps tail valid so append works after reverse', () => {
    const l = buildList([1, 2, 3]);
    l.reverse();
    l.append(0);
    expect(toArray(l)).toEqual([3, 2, 1, 0]);
    expect(l.head?.value).toBe(3);
    expect(l.tail?.value).toBe(0);
    expect(l.length).toBe(4);
  });

  it('reversing twice restores the original order', () => {
    const l = buildList([10, 20, 30, 40]);
    l.reverse();
    l.reverse();
    expect(toArray(l)).toEqual([10, 20, 30, 40]);
    expect(l.head?.value).toBe(10);
    expect(l.tail?.value).toBe(40);
  });

  it('works with string values', () => {
    const l = buildList(['a', 'b', 'c']);
    l.reverse();
    expect(toArray(l)).toEqual(['c', 'b', 'a']);
  });

  describe('tailRecursiveReverse()', () => {
    it.each<[number[], number[]]>([
      [[], []],
      [[1], [1]],
      [
        [1, 2],
        [2, 1],
      ],
      [
        [1, 2, 3],
        [3, 2, 1],
      ],
      [
        [1, 2, 3, 4, 5],
        [5, 4, 3, 2, 1],
      ],
    ])('tail-recursively reverses %j -> %j', (input, expected) => {
      const l = buildList(input);
      l.tail = l.head;
      l.head = l.tailRecursiveReverse(l.head);
      expect(toArray(l)).toEqual(expected);
      expect(l.head?.value ?? null).toBe(expected[0] ?? null);
      expect(l.tail?.value ?? null).toBe(expected[expected.length - 1] ?? null);
      expect(l.tail?.next ?? null).toBeNull();
    });
  });
});

import { describe, it, expect, beforeEach } from 'vitest';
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

describe('reverseInBetween', () => {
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
    list.reverseInBetween(1, 2);
    expect(toArray(list)).toEqual([]);
    expect(list.head).toBeNull();
    expect(list.tail).toBeNull();
  });

  it('leaves a single-node list unchanged', () => {
    const l = buildList([10]);
    l.reverseInBetween(1, 1);
    expect(toArray(l)).toEqual([10]);
    expect(l.head?.value).toBe(10);
    expect(l.tail?.value).toBe(10);
  });

  it.each<[number[], number, number, number[]]>([
    [[10, 20, 30, 40], 2, 2, [10, 20, 30, 40]],
    [[10, 20, 30, 40], 2, 3, [10, 30, 20, 40]],
    [[10, 20, 30, 40, 50, 60], 2, 5, [10, 50, 40, 30, 20, 60]],
    [[10, 20, 30, 40, 50], 1, 3, [30, 20, 10, 40, 50]],
    [[10, 20], 1, 2, [20, 10]],
    [[10, 20, 30, 40], 2, 4, [10, 40, 30, 20]],
    [[10, 20, 30, 40], 1, 4, [40, 30, 20, 10]],
  ])('reverseInBetween(%j, %i, %i) -> %j', (input, left, right, expected) => {
    const l = buildList(input);
    l.reverseInBetween(left, right);
    expect(toArray(l)).toEqual(expected);
    expect(l.head?.value ?? null).toBe(expected[0] ?? null);
    expect(l.tail?.value ?? null).toBe(expected[expected.length - 1] ?? null);
    expect(l.tail?.next ?? null).toBeNull();
  });

  it('keeps tail valid so append works after reversing up to the end', () => {
    const l = buildList([10, 20, 30, 40]);
    l.reverseInBetween(2, 4);
    l.append(50);
    expect(toArray(l)).toEqual([10, 40, 30, 20, 50]);
    expect(l.tail?.value).toBe(50);
  });

  it('leaves the list unchanged when left >= right', () => {
    const l = buildList([10, 20, 30, 40]);
    l.reverseInBetween(4, 2);
    expect(toArray(l)).toEqual([10, 20, 30, 40]);
  });

  it('works with string values', () => {
    const l = buildList(['a', 'b', 'c', 'd']);
    l.reverseInBetween(2, 3);
    expect(toArray(l)).toEqual(['a', 'c', 'b', 'd']);
  });
});

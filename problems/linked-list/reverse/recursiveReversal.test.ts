import { describe, it, expect } from 'vitest';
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

describe('recursiveReversal', () => {
  it('builds a list cleanly with append', () => {
    const l = buildList([10, 20, 30]);
    expect(toArray(l)).toEqual([10, 20, 30]);
    expect(l.head?.value).toBe(10);
    expect(l.tail?.value).toBe(30);
    expect(l.length).toBe(3);
  });

  it.todo('reverses an empty list');
  it.todo('reverses a single-node list');
  it.todo('reverses a multi-node list recursively');

  // Once you add `reverse(): void` to LinkedList in recursiveReversal.ts, uncomment below:
  // it.each<[number[], number[]]>([
  //   [[], []],
  //   [[1], [1]],
  //   [[1, 2], [2, 1]],
  //   [[1, 2, 3, 4, 5], [5, 4, 3, 2, 1]],
  // ])('reverses %j -> %j', (input, expected) => {
  //   const l = buildList(input);
  //   l.reverse();
  //   expect(toArray(l)).toEqual(expected);
  //   expect(l.head?.value ?? null).toBe(expected[0] ?? null);
  //   expect(l.tail?.value ?? null).toBe(expected[expected.length - 1] ?? null);
  //   if (l.tail) expect(l.tail.next).toBeNull();
  // });
});

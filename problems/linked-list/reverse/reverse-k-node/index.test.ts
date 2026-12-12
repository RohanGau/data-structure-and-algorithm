import { describe, it, expect, beforeEach } from 'vitest';
import { LinkedList, ListNode } from './index.ts';

function buildList<T>(values: T[]): LinkedList<T> {
  const list = new LinkedList<T>();
  for (const v of values) list.append(v);
  return list;
}

function toArray<T>(list: LinkedList<T>): T[] {
  const out: T[] = [];
  const seen = new Set<ListNode<T>>();
  let curr = list.head;
  while (curr !== null) {
    if (seen.has(curr)) {
      throw new Error('Cycle detected while traversing linked list');
    }
    seen.add(curr);
    out.push(curr.value);
    curr = curr.next;
  }
  return out;
}

function getLastNode<T>(list: LinkedList<T>): ListNode<T> | null {
  const seen = new Set<ListNode<T>>();
  let curr = list.head;
  let last: ListNode<T> | null = null;
  while (curr !== null) {
    if (seen.has(curr)) {
      throw new Error('Cycle detected while finding last node');
    }
    seen.add(curr);
    last = curr;
    curr = curr.next;
  }
  return last;
}

describe('reverseKNode', () => {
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
    list.reverseKNode(2);
    expect(toArray(list)).toEqual([]);
    expect(list.head).toBeNull();
    expect(list.tail).toBeNull();
    expect(list.length).toBe(0);
  });

  it('leaves a single-node list unchanged', () => {
    const l = buildList([10]);
    l.reverseKNode(2);
    expect(toArray(l)).toEqual([10]);
    expect(l.head?.value).toBe(10);
    expect(l.tail?.value).toBe(10);
  });

  it.each([1, 0, -2])('leaves the list unchanged when k = %i', (k) => {
    const l = buildList([10, 20, 30, 40]);
    l.reverseKNode(k);
    expect(toArray(l)).toEqual([10, 20, 30, 40]);
    expect(l.head?.value).toBe(10);
    expect(l.tail?.value).toBe(40);
  });

  it.each<[number[], number, number[]]>([
    [[10, 20, 30, 40, 50, 60, 70], 2, [20, 10, 40, 30, 60, 50, 70]],
    [[10, 20, 30, 40, 50, 60], 2, [20, 10, 40, 30, 60, 50]],
    [[10, 20, 30, 40, 50], 2, [20, 10, 40, 30, 50]],
    [[10, 20, 30, 40, 50], 3, [30, 20, 10, 40, 50]],
    [[10, 20, 30, 40, 50, 60], 3, [30, 20, 10, 60, 50, 40]],
    [[10, 20, 30, 40], 4, [40, 30, 20, 10]],
    [[10, 20, 30, 40], 5, [10, 20, 30, 40]],
    [[10, 20], 2, [20, 10]],
  ])('reverseKNode(%j, k=%i) -> %j', (input, k, expected) => {
    const l = buildList(input);
    l.reverseKNode(k);
    expect(toArray(l)).toEqual(expected);
    expect(l.length).toBe(expected.length);
    expect(l.head?.value ?? null).toBe(expected[0] ?? null);

    const last = getLastNode(l);
    expect(last?.value ?? null).toBe(expected[expected.length - 1] ?? null);
    expect(last?.next ?? null).toBeNull();
  });

  it('keeps tail valid when leftover nodes remain so append works', () => {
    const l = buildList([10, 20, 30, 40, 50]);
    l.reverseKNode(3);
    l.append(60);
    expect(toArray(l)).toEqual([30, 20, 10, 40, 50, 60]);
    expect(l.tail?.value).toBe(60);
  });

  it('reversing twice with the same k restores the original order', () => {
    const l = buildList([10, 20, 30, 40, 50, 60, 70]);
    l.reverseKNode(3);
    l.reverseKNode(3);
    expect(toArray(l)).toEqual([10, 20, 30, 40, 50, 60, 70]);
    expect(l.head?.value).toBe(10);
  });

  it('works with string values', () => {
    const l = buildList(['a', 'b', 'c', 'd', 'e']);
    l.reverseKNode(2);
    expect(toArray(l)).toEqual(['b', 'a', 'd', 'c', 'e']);
  });
});

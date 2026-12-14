import { describe, it, expect, beforeEach } from 'vitest';
import { LinkedList } from './linkedList.ts';

function buildList<T>(values: T[]): LinkedList<T> {
  const list = new LinkedList<T>();
  for (const v of values) list.append(v);
  return list;
}

describe('LinkedList', () => {
  let list: LinkedList<number>;

  beforeEach(() => {
    list = new LinkedList<number>();
  });

  describe('initial state', () => {
    it('starts empty with null head/tail and size 0', () => {
      expect(list.isEmpty()).toBe(true);
      expect(list.size).toBe(0);
      expect(list.head).toBeNull();
      expect(list.tail).toBeNull();
      expect(list.toArray()).toEqual([]);
      expect(list.get(0)).toBeNull();
    });
  });

  describe('prepend & append', () => {
    it('prepends to an empty list and updates head, tail, and size', () => {
      list.prepend(10);
      expect(list.toArray()).toEqual([10]);
      expect(list.size).toBe(1);
      expect(list.isEmpty()).toBe(false);
      expect(list.head?.value).toBe(10);
      expect(list.tail?.value).toBe(10);
    });

    it('prepends multiple values in reverse insertion order', () => {
      list.prepend(30);
      list.prepend(20);
      list.prepend(10);
      expect(list.toArray()).toEqual([10, 20, 30]);
      expect(list.size).toBe(3);
      expect(list.head?.value).toBe(10);
      expect(list.tail?.value).toBe(30);
    });

    it('appends to an empty list and multiple values in insertion order', () => {
      list.append(10);
      expect(list.head?.value).toBe(10);
      expect(list.tail?.value).toBe(10);

      list.append(20);
      list.append(30);
      expect(list.toArray()).toEqual([10, 20, 30]);
      expect(list.size).toBe(3);
      expect(list.head?.value).toBe(10);
      expect(list.tail?.value).toBe(30);
    });

    it('supports mixed prepend and append operations', () => {
      list.append(20);
      list.prepend(10);
      list.append(30);
      list.prepend(5);
      expect(list.toArray()).toEqual([5, 10, 20, 30]);
      expect(list.size).toBe(4);
      expect(list.head?.value).toBe(5);
      expect(list.tail?.value).toBe(30);
    });
  });

  describe('insertAt', () => {
    it.each<[number[], number, number, number[]]>([
      [[], 0, 10, [10]],
      [[10, 20, 30], 0, 5, [5, 10, 20, 30]],
      [[10, 20, 30], 1, 15, [10, 15, 20, 30]],
      [[10, 20, 30, 40], 2, 25, [10, 20, 25, 30, 40]],
      [[5, 10, 20, 30, 40, 50, 60], 4, 35, [5, 10, 20, 30, 35, 40, 50, 60]],
      [[10, 20, 30], 3, 40, [10, 20, 30, 40]],
    ])('insertAt on %j at index %i with %i -> %j', (initial, index, value, expected) => {
      const l = buildList(initial);
      expect(l.insertAt(index, value)).toBe(true);
      expect(l.toArray()).toEqual(expected);
      expect(l.size).toBe(expected.length);
      expect(l.head?.value).toBe(expected[0]);
      expect(l.tail?.value).toBe(expected[expected.length - 1]);
    });

    it('updates tail when inserting at index === size so later appends work', () => {
      const l = buildList([10, 20]);
      expect(l.insertAt(2, 30)).toBe(true);
      l.append(40);
      expect(l.toArray()).toEqual([10, 20, 30, 40]);
      expect(l.size).toBe(4);
      expect(l.tail?.value).toBe(40);
    });

    it.each<[number[], number]>([
      [[], 1],
      [[10, 20], -1],
      [[10, 20], 3],
    ])('returns false for out-of-bounds index on %j (index %i)', (initial, index) => {
      const l = buildList(initial);
      expect(l.insertAt(index, 99)).toBe(false);
      expect(l.toArray()).toEqual(initial);
      expect(l.size).toBe(initial.length);
    });
  });

  describe('get & indexOf', () => {
    it.each<[number, number | null]>([
      [0, 10],
      [1, 20],
      [2, 30],
      [-1, null],
      [3, null],
    ])('get(%i) -> %j', (index, expected) => {
      const l = buildList([10, 20, 30]);
      expect(l.get(index)).toBe(expected);
    });

    it('returns EMPTY LIST from indexOf on an empty list', () => {
      expect(list.indexOf(10)).toBe('EMPTY LIST');
    });

    it('returns the index of matching values (first match for duplicates)', () => {
      const l = buildList([10, 20, 30, 20]);
      expect(l.indexOf(10)).toBe(0);
      expect(l.indexOf(20)).toBe(1);
      expect(l.indexOf(30)).toBe(2);
    });

    it('returns NOT FOUND when value does not exist in non-empty list', () => {
      const l = buildList([10, 20, 30]);
      expect(l.indexOf(99)).toBe('NOT FOUND');
    });
  });

  describe('removeFirst & removeLast', () => {
    it('returns false when removing from an empty list', () => {
      expect(list.removeFirst()).toBe(false);
      expect(list.removeLast()).toBe(false);
      expect(list.size).toBe(0);
    });

    it('removes the only element cleanly with removeFirst', () => {
      list.append(10);
      expect(list.removeFirst()).toBe(true);
      expect(list.toArray()).toEqual([]);
      expect(list.size).toBe(0);
      expect(list.isEmpty()).toBe(true);
      expect(list.head).toBeNull();
      expect(list.tail).toBeNull();
    });

    it('removes the only element cleanly with removeLast', () => {
      list.append(10);
      expect(list.removeLast()).toBe(true);
      expect(list.toArray()).toEqual([]);
      expect(list.size).toBe(0);
      expect(list.head).toBeNull();
      expect(list.tail).toBeNull();
    });

    it('removes first and last elements from multi-element lists', () => {
      const l = buildList([10, 20, 30, 40]);
      expect(l.removeFirst()).toBe(true);
      expect(l.toArray()).toEqual([20, 30, 40]);
      expect(l.head?.value).toBe(20);
      expect(l.size).toBe(3);

      expect(l.removeLast()).toBe(true);
      expect(l.toArray()).toEqual([20, 30]);
      expect(l.tail?.value).toBe(30);
      expect(l.tail?.next).toBeNull();
      expect(l.size).toBe(2);
    });
  });

  describe('removeAt', () => {
    it.each<[number[], number, number[]]>([
      [[10], 0, []],
      [[10, 20, 30], 0, [20, 30]],
      [[10, 20, 30], 1, [10, 30]],
      [[10, 20, 30, 40], 2, [10, 20, 40]],
      [[10, 20, 30], 2, [10, 20]],
    ])('removeAt on %j at index %i -> %j', (initial, index, expected) => {
      const l = buildList(initial);
      expect(l.removeAt(index)).toBe(true);
      expect(l.toArray()).toEqual(expected);
      expect(l.size).toBe(expected.length);
    });

    it.each<[number[], number]>([
      [[], 0],
      [[10, 20], -1],
      [[10, 20], 2],
    ])('returns false for invalid index on %j (index %i)', (initial, index) => {
      const l = buildList(initial);
      expect(l.removeAt(index)).toBe(false);
      expect(l.toArray()).toEqual(initial);
      expect(l.size).toBe(initial.length);
    });
  });

  describe('removeValue', () => {
    it('returns false on empty list or missing value', () => {
      expect(list.removeValue(10)).toBe(false);
      const l = buildList([10, 20, 30]);
      expect(l.removeValue(99)).toBe(false);
      expect(l.toArray()).toEqual([10, 20, 30]);
      expect(l.size).toBe(3);
    });

    it.each<[number[], number, number[]]>([
      [[10], 10, []],
      [[10, 20, 30], 10, [20, 30]],
      [[10, 20, 30], 20, [10, 30]],
      [[10, 20, 30, 40], 30, [10, 20, 40]],
      [[10, 20, 30], 30, [10, 20]],
      [[10, 20, 30, 20], 20, [10, 30, 20]],
    ])('removeValue on %j for %i -> %j', (initial, value, expected) => {
      const l = buildList(initial);
      expect(l.removeValue(value)).toBe(true);
      expect(l.toArray()).toEqual(expected);
      expect(l.size).toBe(expected.length);
      expect(l.head?.value ?? null).toBe(expected[0] ?? null);
      expect(l.tail?.value ?? null).toBe(expected[expected.length - 1] ?? null);
    });
  });

  describe('reverse', () => {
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
    ])('reverse %j -> %j', (input, expected) => {
      const l = buildList(input);
      l.reverse();
      expect(l.toArray()).toEqual(expected);
      expect(l.size).toBe(expected.length);
      expect(l.head?.value ?? null).toBe(expected[0] ?? null);
      expect(l.tail?.value ?? null).toBe(expected[expected.length - 1] ?? null);
      if (l.tail) {
        expect(l.tail.next).toBeNull();
      }
    });

    it('keeps tail valid so append works after reverse', () => {
      const l = buildList([1, 2, 3]);
      l.reverse();
      l.append(0);
      expect(l.toArray()).toEqual([3, 2, 1, 0]);
      expect(l.tail?.value).toBe(0);
    });
  });

  describe('clear & generic types', () => {
    it('clears all nodes and allows reusing the list', () => {
      const l = buildList([1, 2, 3]);
      l.clear();
      expect(l.isEmpty()).toBe(true);
      expect(l.size).toBe(0);
      expect(l.head).toBeNull();
      expect(l.tail).toBeNull();
      expect(l.toArray()).toEqual([]);

      l.append(42);
      expect(l.toArray()).toEqual([42]);
      expect(l.size).toBe(1);
    });

    it('works with string values', () => {
      const l = buildList(['a', 'b', 'c']);
      expect(l.get(1)).toBe('b');
      expect(l.indexOf('c')).toBe(2);
      l.reverse();
      expect(l.toArray()).toEqual(['c', 'b', 'a']);
    });
  });
});

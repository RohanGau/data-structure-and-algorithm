import { describe, it, expect } from 'vitest';
import { encode, decode } from './index.ts';

const roundTrip = (strs: string[]) => decode(encode(strs));

describe('encode / decode', () => {
  describe('examples from the problem statement', () => {
    it('["neet","code","love","you"] round-trips', () => {
      const input = ['neet', 'code', 'love', 'you'];
      expect(roundTrip(input)).toEqual(input);
    });

    it('["we","say",":","yes"] round-trips', () => {
      const input = ['we', 'say', ':', 'yes'];
      expect(roundTrip(input)).toEqual(input);
    });
  });

  describe('empty things (the classic traps)', () => {
    it('empty list round-trips to an empty list', () => {
      expect(roundTrip([])).toEqual([]);
    });

    it('decode("") is an empty list', () => {
      expect(decode('')).toEqual([]);
    });

    it('a list with one empty string is NOT the same as an empty list', () => {
      expect(roundTrip([''])).toEqual(['']);
      expect(encode([''])).not.toBe(encode([]));
    });

    it('several empty strings keep their count', () => {
      expect(roundTrip(['', ''])).toEqual(['', '']);
      expect(roundTrip(['', '', ''])).toHaveLength(3);
    });

    it('empty strings mixed with real ones keep their positions', () => {
      expect(roundTrip(['', 'a', ''])).toEqual(['', 'a', '']);
      expect(roundTrip(['a', '', 'b'])).toEqual(['a', '', 'b']);
    });
  });

  describe('strings that look like the format itself', () => {
    it.each<[string, string[]]>([
      ['contains the delimiter #', ['a#b', '#', '##']],
      ['looks like a length prefix', ['3#abc', '12#', '5#']],
      ['digits only', ['123', '0', '9876543210']],
      ['a lone # and a lone digit', ['#', '1']],
      ['looks like an entire encoded string', ['2#we3#say']],
      ['contains common delimiters , ; | : /', ['a,b', ';', '|x|', 'a:b/c']],
      ['already looks encoded, twice over', [encode(['a', 'b']), encode([''])]],
    ])('%s', (_name, input) => {
      expect(roundTrip(input)).toEqual(input);
    });

    it('encoding an encoded string still round-trips (nesting)', () => {
      const inner = ['a#b', '', '1#x'];
      const outer = [encode(inner), 'tail'];
      const decodedOuter = roundTrip(outer);
      expect(decodedOuter).toEqual(outer);
      expect(decode(decodedOuter[0]!)).toEqual(inner);
    });
  });

  describe('whitespace, control and unicode characters', () => {
    it.each<[string, string[]]>([
      ['spaces only', [' ', '   ', 'a b']],
      ['tabs and newlines', ['\t', 'x\ny', '\r\n', '\n\n']],
      ['null character', ['\0', 'a\0b']],
      ['accented and CJK text', ['héllo', '日本語', 'Привет']],
      ['emoji (surrogate pairs, length 2 each)', ['😀', 'a😀b', '👨‍👩‍👧']],
      ['a lone surrogate half', ['\ud800', 'x\udc00y']],
    ])('%s', (_name, input) => {
      expect(roundTrip(input)).toEqual(input);
    });

    it('survives every character code 0..255 (the problem\'s ASCII range)', () => {
      const all = Array.from({ length: 256 }, (_, c) => String.fromCharCode(c));
      expect(roundTrip(all)).toEqual(all);
      expect(roundTrip([all.join('')])).toEqual([all.join('')]);
    });
  });

  describe('lengths with more than one digit', () => {
    it('a 12-character string (two-digit prefix)', () => {
      const input = ['abcdefghijkl', 'x'];
      expect(roundTrip(input)).toEqual(input);
    });

    it('a 10,000-character string (five-digit prefix)', () => {
      const input = ['x'.repeat(10000), 'y'];
      expect(roundTrip(input)).toEqual(input);
    });

    it('strings of every length from 0 to 200 in one list', () => {
      const input = Array.from({ length: 201 }, (_, n) => 'a'.repeat(n));
      expect(roundTrip(input)).toEqual(input);
    });

    it('a long string made only of #', () => {
      const input = ['#'.repeat(150), '#'];
      expect(roundTrip(input)).toEqual(input);
    });
  });

  describe('encoding properties', () => {
    it('encode returns a single string', () => {
      expect(typeof encode(['a', 'b'])).toBe('string');
    });

    it('different lists never share an encoding (injective)', () => {
      const lists: string[][] = [
        [],
        [''],
        ['', ''],
        ['ab'],
        ['a', 'b'],
        ['a#b'],
        ['a', '#', 'b'],
        ['1', 'a'],
        ['1#a'],
        ['11#a'],
      ];
      const encodings = lists.map(encode);
      expect(new Set(encodings).size).toBe(lists.length);
    });

    it('order is preserved', () => {
      expect(roundTrip(['c', 'a', 'b'])).toEqual(['c', 'a', 'b']);
    });

    it('duplicates are preserved', () => {
      expect(roundTrip(['a', 'a', 'a'])).toEqual(['a', 'a', 'a']);
    });

    it('is deterministic: same input gives the same encoding', () => {
      expect(encode(['x', 'y#z'])).toBe(encode(['x', 'y#z']));
    });

    it('decode needs only the encoded string (survives a trip over the wire)', () => {
      const input = ['we', 'say', ':', 'yes', '', 'a#b'];
      const wire = JSON.parse(JSON.stringify(encode(input)));
      expect(decode(wire)).toEqual(input);
    });

    it('does not mutate the input array', () => {
      const input = ['b', 'a', ''];
      const copy = [...input];
      encode(input);
      expect(input).toEqual(copy);
    });

    it('two independent encodings do not interfere (no shared state)', () => {
      const a = encode(['one', 'two']);
      const b = encode(['three']);
      expect(decode(b)).toEqual(['three']);
      expect(decode(a)).toEqual(['one', 'two']);
    });
  });

  describe('randomized round trips (deterministic seed)', () => {
    it('200 random lists over an adversarial alphabet', () => {
      const alphabet = ['#', '0', '1', '2', '9', ',', ' ', 'a', '\n'];
      let seed = 2024;
      const next = (n: number) => {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        return seed % n;
      };

      for (let t = 0; t < 200; t++) {
        const count = next(9);
        const input: string[] = [];
        for (let i = 0; i < count; i++) {
          let s = '';
          const len = next(11);
          for (let c = 0; c < len; c++) s += alphabet[next(alphabet.length)];
          input.push(s);
        }
        expect(roundTrip(input)).toEqual(input);
      }
    });
  });

  describe('performance', () => {
    it('round-trips 50,000 strings quickly (linear in total characters)', () => {
      const input = Array.from({ length: 50000 }, (_, i) => `item#${i}-${'z'.repeat(i % 20)}`);

      const start = performance.now();
      const result = roundTrip(input);
      const elapsed = performance.now() - start;

      expect(result).toEqual(input);
      expect(elapsed).toBeLessThan(1000);
    });
  });
});

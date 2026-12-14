import { describe, it, expect, beforeAll } from 'vitest';
import vm from 'node:vm';
import fs from 'node:fs';
import * as esbuild from 'esbuild-wasm';
import { makeVirtualFsPlugin } from './virtualFs.ts';

const HARNESS = fs.readFileSync(new URL('./harness.js', import.meta.url), 'utf8');

beforeAll(() => esbuild.initialize({}));

async function bundleIt(entry: string, files: Record<string, string>) {
  const r = await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    format: 'iife',
    logLevel: 'silent',
    plugins: [makeVirtualFsPlugin(files)],
  });
  return r.outputFiles[0]!.text;
}

/** Run bundle + harness in a vm context that fakes a Web Worker's `self`. */
async function execute(code: string) {
  const messages: any[] = [];
  let resolve!: () => void;
  const done = new Promise<void>((r) => (resolve = r));
  const self = {
    postMessage: (m: any) => (m.type === 'done' ? resolve() : messages.push(m)),
    addEventListener: () => {},
  };
  const ctx = vm.createContext({ self, performance, setTimeout, console: {} });
  vm.runInContext(
    `${HARNESS}\ntry {\n${code}\n} catch (e) { __dsa.fail(e); }\n__dsa.finish();`,
    ctx
  );
  await done;
  return messages;
}

describe('playground runner', () => {
  it('runs a file and captures console output', async () => {
    const files = { 'a/x.ts': `const n: number = 2; console.log('hi', { n });` };
    const msgs = await execute(await bundleIt('a/x.ts', files));
    expect(msgs).toEqual([{ type: 'console', level: 'log', text: 'hi {\n  "n": 2\n}' }]);
  });

  it('runs sibling tests, including it.each, failures, todo', async () => {
    const files = {
      'a/sum.ts': `export const sum = (a: number, b: number): number => a + b;`,
      'a/sum.test.ts': `
        import { describe, it, expect } from 'vitest';
        import { sum } from './sum.ts';
        describe('sum', () => {
          it.each<[number, number, number]>([[1, 2, 3], [2, 2, 5]])('sum(%i, %i) -> %i', (a, b, e) => {
            expect(sum(a, b)).toBe(e);
          });
          it('deep equal', () => expect([{ a: 1 }]).toEqual([{ a: 1 }]));
          it('throws', () => expect(() => { throw new Error('boom'); }).toThrow('boom'));
          it('not', () => expect(1).not.toBe(2));
          it('async fail', async () => { await Promise.resolve(); expect(1).toBe(2); });
          it.todo('later');
        });`,
    };
    const msgs = (await execute(await bundleIt('a/sum.test.ts', files))).filter(
      (m) => m.type === 'test'
    );
    expect(msgs.map((m) => [m.name, m.status])).toEqual([
      ['sum › sum(1, 2) -> 3', 'pass'],
      ['sum › sum(2, 2) -> 5', 'fail'],
      ['sum › deep equal', 'pass'],
      ['sum › throws', 'pass'],
      ['sum › not', 'pass'],
      ['sum › async fail', 'fail'],
      ['sum › later', 'todo'],
    ]);
    expect(msgs[1].error).toBe('expected 4 to be 5');
  });

  it('reports a missing relative import', async () => {
    await expect(bundleIt('a/y.ts', { 'a/y.ts': `import './nope.ts';` })).rejects.toThrow(
      /Cannot find/
    );
  });

  it('rejects bare package imports with a clear message', async () => {
    await expect(bundleIt('a/y.ts', { 'a/y.ts': `import 'lodash';` })).rejects.toThrow(
      /only relative files/
    );
  });
});

describe('harness extras', () => {
  it('runs beforeEach/afterEach hooks, honours it.only, supports rejects', async () => {
    const files = {
      'a/h.test.ts': `
        import { describe, it, expect, beforeEach } from 'vitest';
        let n = 0;
        beforeEach(() => { n++; });
        describe('s', () => {
          it('first', () => expect(n).toBe(1));
          it.only('second', () => expect(n).toBe(1));
          it('rejects', async () => { await expect(Promise.reject(new Error('x'))).rejects.toThrow('x'); });
        });`,
    };
    const msgs = (await execute(await bundleIt('a/h.test.ts', files))).filter(
      (m) => m.type === 'test'
    );
    expect(msgs.map((m) => [m.name, m.status])).toEqual([
      ['s › first', 'skipped'],
      ['s › second', 'pass'],
      ['s › rejects', 'skipped'],
    ]);
  });

  it('beforeEach runs for every test', async () => {
    const files = {
      'a/h.test.ts': `
      import { it, expect, beforeEach } from 'vitest';
      let n = 0; beforeEach(() => { n++; });
      it('a', () => expect(n).toBe(1)); it('b', () => expect(n).toBe(2));`,
    };
    const msgs = (await execute(await bundleIt('a/h.test.ts', files))).filter(
      (m) => m.type === 'test'
    );
    expect(msgs.map((m) => m.status)).toEqual(['pass', 'pass']);
  });

  it('does not resolve imports that climb above the root', async () => {
    await expect(
      bundleIt('a/y.ts', { 'a/y.ts': `import '../../x.ts';`, 'x.ts': '' })
    ).rejects.toThrow(/Cannot find/);
  });
});

describe('harness robustness', () => {
  it('reports a throwing beforeAll instead of hanging', async () => {
    const files = {
      'a/b.test.ts': `import { it, beforeAll } from 'vitest'; beforeAll(() => { throw new Error('hook boom'); }); it('x', () => {});`,
    };
    const msgs = await execute(await bundleIt('a/b.test.ts', files));
    expect(msgs.some((m) => m.type === 'error' && /hook boom/.test(m.text))).toBe(true);
  });

  it('does not let toContain pass on a value without includes', async () => {
    const files = {
      'a/c.test.ts': `import { it, expect } from 'vitest'; it('x', () => expect(undefined).toContain(1)); it('y', () => expect(5).not.toContain(5));`,
    };
    const msgs = (await execute(await bundleIt('a/c.test.ts', files))).filter(
      (m) => m.type === 'test'
    );
    expect(msgs.map((m) => m.status)).toEqual(['fail', 'pass']);
  });
});

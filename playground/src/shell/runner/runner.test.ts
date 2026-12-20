import { describe, it, expect, beforeAll } from 'vitest';
import vm from 'node:vm';
import fs from 'node:fs';
import * as esbuild from 'esbuild-wasm';
import { makeVirtualFsPlugin, workerSource, type Vfs, type VirtualFsOptions } from './virtualFs.ts';

const HARNESS = fs.readFileSync(new URL('./harness.js', import.meta.url), 'utf8');

beforeAll(() => esbuild.initialize({}));

async function bundleIt(
  entry: string,
  files: Vfs | Record<string, string>,
  options: VirtualFsOptions = {}
) {
  const r = await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    format: 'iife',
    logLevel: 'silent',
    plugins: [makeVirtualFsPlugin(files, options)],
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
  const ctx = vm.createContext({
    self,
    performance,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    MessageChannel,
    console: {},
  });
  vm.runInContext(workerSource(HARNESS, code), ctx);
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

  it('runs user code in strict mode, like an ES module', async () => {
    const files = {
      'a/x.ts': `const o = Object.freeze({ n: 1 });
        try { (o as { n: number }).n = 2; console.log('no throw'); } catch (e) { console.log((e as Error).name); }`,
    };
    const msgs = await execute(await bundleIt('a/x.ts', files));
    expect(msgs).toEqual([{ type: 'console', level: 'log', text: 'TypeError' }]);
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

describe('vitest compatibility', () => {
  const statuses = async (src: string) =>
    (await execute(await bundleIt('a/t.test.ts', { 'a/t.test.ts': src })))
      .filter((m) => m.type === 'test')
      .map((m) => (m.status === 'fail' ? `fail: ${m.error}` : m.status));

  it('supports vi.fn, spyOn and call matchers', async () => {
    const out = await statuses(`
      import { it, expect, vi, afterEach } from 'vitest';
      afterEach(() => vi.restoreAllMocks());
      it('fn', () => {
        const f = vi.fn((x: number) => x * 2);
        expect(f(2)).toBe(4); f(3);
        expect(f).toHaveBeenCalledTimes(2);
        expect(f).toHaveBeenCalledWith(3);
        expect(f).toHaveBeenNthCalledWith(1, 2);
        expect(f.mock.calls).toEqual([[2], [3]]);
        expect(vi.fn()).not.toHaveBeenCalled();
      });
      it('spyOn', () => {
        const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
        console.log('quiet');
        expect(spy).toHaveBeenCalledWith('quiet');
      });
      it('async mocks', async () => {
        const f = vi.fn().mockResolvedValue(1).mockRejectedValueOnce(new Error('once'));
        await expect(f()).rejects.toThrow('once');
        await expect(f()).resolves.toBe(1);
        expect(new Error('x')).toBeInstanceOf(Error);
      });
      it('reports a wrong call count', () => {
        expect(vi.fn()).toHaveBeenCalledTimes(1);
      });`);
    expect(out).toEqual([
      'pass',
      'pass',
      'pass',
      'fail: expected spy to have been called 1 times, but got 0 times',
    ]);
  });

  it('fakes timers and Date.now', async () => {
    const out = await statuses(`
      import { it, expect, vi, beforeEach, afterEach } from 'vitest';
      beforeEach(() => vi.useFakeTimers());
      afterEach(() => vi.useRealTimers());
      it('sync', () => {
        const t0 = Date.now(); const seen: number[] = [];
        setTimeout(() => seen.push(Date.now() - t0), 100);
        const id = setInterval(() => seen.push(-1), 40);
        expect(vi.getTimerCount()).toBe(2);
        vi.advanceTimersByTime(100);
        clearInterval(id);
        expect(seen).toEqual([-1, -1, 100]);
        expect(new Date().getTime() - t0).toBe(100);
        expect(vi.getTimerCount()).toBe(0);
      });
      it('async', async () => {
        const seen: string[] = [];
        setTimeout(async () => { await Promise.resolve(); seen.push('a'); setTimeout(() => seen.push('b'), 10); }, 5);
        await vi.runAllTimersAsync();
        expect(seen).toEqual(['a', 'b']);
      });
      it('async advance', async () => {
        const p = new Promise((r) => setTimeout(() => r('ok'), 50));
        await vi.advanceTimersByTimeAsync(50);
        await expect(p).resolves.toBe('ok');
      });`);
    expect(out).toEqual(['pass', 'pass', 'pass']);
  });

  it('awaits queued tasks before the suites and resolves bare modules', async () => {
    const vfs: Vfs = {
      has: async (p) => p === 'a/x.ts',
      read: async () =>
        `import { greet } from '@pg/greet'; __pg.task(async () => { await 0; console.log(greet('pg')); });`,
    };
    const code = await bundleIt('a/x.ts', vfs, {
      modules: { '@pg/greet': `export const greet = (n: string): string => 'hi ' + n;` },
    });
    expect(await execute(code)).toEqual([{ type: 'console', level: 'log', text: 'hi pg' }]);
  });
});

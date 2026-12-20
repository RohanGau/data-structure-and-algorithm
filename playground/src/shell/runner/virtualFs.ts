import type { Plugin } from 'esbuild-wasm';

/** Name of the worker global set up by harness.js. */
export const RUNTIME_GLOBAL = '__pg';

// Test files `import ... from 'vitest'`; the worker harness provides these globals instead.
const VITEST_SHIM = `
const d = globalThis.${RUNTIME_GLOBAL};
export const describe = d.describe, it = d.it, test = d.test, expect = d.expect, vi = d.vi;
export const beforeEach = d.beforeEach, afterEach = d.afterEach, beforeAll = d.beforeAll, afterAll = d.afterAll;
`;

/** Files the bundler can read. Paths are relative to the playground root, without a leading slash. */
export interface Vfs {
  has(path: string): boolean | Promise<boolean>;
  read(path: string): string | Promise<string>;
}

export const vfsFromRecord = (files: Record<string, string>): Vfs => ({
  has: (p) => files[p] !== undefined,
  read: (p) => files[p] ?? '',
});

export interface VirtualFsOptions {
  /** Bare specifiers (e.g. `@pg/demo`) mapped to TypeScript source. */
  modules?: Record<string, string>;
}

export const normalize = (p: string): string => {
  const out: string[] = [];
  for (const seg of p.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..' && out.length && out[out.length - 1] !== '..') out.pop();
    else out.push(seg); // a '..' above the root stays in the path, so it never resolves to a file
  }
  return out.join('/');
};
const dirname = (p: string) => p.split('/').slice(0, -1).join('/');

export async function resolveRelative(
  importer: string,
  spec: string,
  files: Vfs | Record<string, string>
): Promise<string | null> {
  const vfs = isVfs(files) ? files : vfsFromRecord(files);
  const base = normalize(`${dirname(importer)}/${spec}`);
  const candidates = [base, `${base}.ts`, `${base}.js`];
  if (base.endsWith('.js')) candidates.push(base.replace(/\.js$/, '.ts'));
  for (const c of candidates) if (!c.startsWith('..') && (await vfs.has(c))) return c;
  return null;
}

const isVfs = (v: Vfs | Record<string, string>): v is Vfs =>
  typeof (v as Vfs).has === 'function' && typeof (v as Vfs).read === 'function';

export function makeVirtualFsPlugin(
  files: Vfs | Record<string, string>,
  options: VirtualFsOptions = {}
): Plugin {
  const vfs = isVfs(files) ? files : vfsFromRecord(files);
  const modules = options.modules ?? {};
  const bare = ['vitest', ...Object.keys(modules)].map((m) => `"${m}"`).join(', ');
  return {
    name: 'virtual-fs',
    setup(build) {
      build.onResolve({ filter: /.*/ }, async (args) => {
        if (args.path === 'vitest') return { path: 'vitest', namespace: 'shim' };
        if (modules[args.path] !== undefined) return { path: args.path, namespace: 'module' };
        if (args.kind === 'entry-point') return { path: normalize(args.path), namespace: 'fs' };
        if (args.path.startsWith('.') && args.namespace === 'fs') {
          const hit = await resolveRelative(args.importer, args.path, vfs);
          if (hit) return { path: hit, namespace: 'fs' };
          return {
            errors: [{ text: `Cannot find "${args.path}" imported from ${args.importer}` }],
          };
        }
        return {
          errors: [
            {
              text: `Cannot import "${args.path}": only relative files and ${bare} are supported`,
            },
          ],
        };
      });
      build.onLoad({ filter: /.*/, namespace: 'shim' }, () => ({
        contents: VITEST_SHIM,
        loader: 'js',
      }));
      build.onLoad({ filter: /.*/, namespace: 'module' }, (args) => ({
        contents: modules[args.path] ?? '',
        loader: 'ts',
      }));
      build.onLoad({ filter: /.*/, namespace: 'fs' }, async (args) => ({
        contents: await vfs.read(args.path),
        loader: args.path.endsWith('.ts') ? 'ts' : 'js',
      }));
    },
  };
}

/**
 * Wrap a bundled IIFE with the harness so it runs in a worker and reports through postMessage.
 * The strict wrapper restores ES module semantics, which esbuild's IIFE output drops.
 */
export const workerSource = (harness: string, code: string): string =>
  `${harness}\ntry {\n(function () {\n'use strict';\n${code}\n})();\n} catch (e) { ${RUNTIME_GLOBAL}.fail(e); }\n${RUNTIME_GLOBAL}.finish();`;

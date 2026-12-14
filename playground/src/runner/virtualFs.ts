import type { Plugin } from 'esbuild-wasm';

// Test files `import ... from 'vitest'`; the worker harness provides these globals instead.
const VITEST_SHIM = `
const d = globalThis.__dsa;
export const describe = d.describe, it = d.it, test = d.test, expect = d.expect;
export const beforeEach = d.beforeEach, afterEach = d.afterEach, beforeAll = d.beforeAll, afterAll = d.afterAll;
`;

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

export function resolveRelative(
  importer: string,
  spec: string,
  files: Record<string, string>
): string | null {
  const base = normalize(`${dirname(importer)}/${spec}`);
  const candidates = [base, `${base}.ts`, `${base}.js`];
  if (base.endsWith('.js')) candidates.push(base.replace(/\.js$/, '.ts'));
  return candidates.find((c) => files[c] !== undefined) ?? null;
}

export function makeVirtualFsPlugin(files: Record<string, string>): Plugin {
  return {
    name: 'virtual-fs',
    setup(build) {
      build.onResolve({ filter: /.*/ }, (args) => {
        if (args.path === 'vitest') return { path: 'vitest', namespace: 'shim' };
        if (args.kind === 'entry-point') return { path: normalize(args.path), namespace: 'fs' };
        if (args.path.startsWith('.')) {
          const hit = resolveRelative(args.importer, args.path, files);
          if (hit) return { path: hit, namespace: 'fs' };
          return {
            errors: [{ text: `Cannot find "${args.path}" imported from ${args.importer}` }],
          };
        }
        return {
          errors: [
            {
              text: `Cannot import "${args.path}": only relative files and "vitest" are supported`,
            },
          ],
        };
      });
      build.onLoad({ filter: /.*/, namespace: 'shim' }, () => ({
        contents: VITEST_SHIM,
        loader: 'js',
      }));
      build.onLoad({ filter: /.*/, namespace: 'fs' }, (args) => ({
        contents: files[args.path] ?? '',
        loader: args.path.endsWith('.ts') ? 'ts' : 'js',
      }));
    },
  };
}

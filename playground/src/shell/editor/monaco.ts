import * as monaco from 'monaco-editor';
import { loader } from '@monaco-editor/react';
import EditorWorker from 'monaco-editor/editor/editor.worker?worker';
import TsWorker from 'monaco-editor/language/typescript/ts.worker?worker';

// Bundle Monaco locally (no CDN) so the playground works offline.
(self as unknown as { MonacoEnvironment: unknown }).MonacoEnvironment = {
  getWorker: (_: string, label: string) =>
    label === 'typescript' || label === 'javascript' ? new TsWorker() : new EditorWorker(),
};
loader.config({ monaco });

// vs-dark comments (#6A9955) are 4.2:1 on the editor background, under the 4.5:1 the vitals gate needs.
monaco.editor.defineTheme('pg-dark', {
  base: 'vs-dark',
  inherit: true,
  rules: [{ token: 'comment', foreground: '7CA668' }],
  colors: {},
});

const ts = monaco.typescript;
const options = {
  target: ts.ScriptTarget.ESNext,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.NodeJs,
  strict: true,
  noEmit: true,
  allowNonTsExtensionImports: true,
  allowImportingTsExtensions: true,
  allowJs: true,
};
ts.typescriptDefaults.setCompilerOptions(options as never);
ts.javascriptDefaults.setCompilerOptions(options as never);
// 2307: module not found, 2691/5097: ".ts" import extension. Real resolution errors surface when you Run.
for (const d of [ts.typescriptDefaults, ts.javascriptDefaults]) {
  d.setDiagnosticsOptions({
    noSemanticValidation: false,
    noSyntaxValidation: false,
    diagnosticCodesToIgnore: [2307, 2691, 5097],
  });
  d.setEagerModelSync(true);
}
ts.typescriptDefaults.addExtraLib(
  `declare module 'vitest' {
     export const describe: any; export const it: any; export const test: any; export const expect: any;
     export const vi: any;
     export const beforeEach: any; export const afterEach: any; export const beforeAll: any; export const afterAll: any;
   }`,
  'file:///vitest-shim.d.ts'
);

const added = new Set<string>();
/** Declarations for bare modules the runner provides (e.g. `@pg/demo`), added once per name. */
export function addModuleTypes(modules: Record<string, string>) {
  for (const [name, source] of Object.entries(modules)) {
    if (added.has(name)) continue;
    added.add(name);
    // Node resolution finds node_modules/<name>/index.ts, so the real source types the import.
    ts.typescriptDefaults.addExtraLib(source, `file:///node_modules/${name}/index.ts`);
  }
}

export { monaco };

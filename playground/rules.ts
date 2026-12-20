// Naming rules and templates shared by the dev file API (fsPlugin.js, Node) and the
// browser-only API used on the deployed site (src/api.static.ts).

const SEG = '[A-Za-z0-9][\\w-]*';
/** `<folder>/<file>.js|ts`, relative to problems/. */
export const FILE_RE = new RegExp(`^(${SEG}/)+[\\w.-]+\\.(js|ts)$`);
/** A folder is one or more segments, so nested topics like linked-list/crud work. */
export const FOLDER_RE = new RegExp(`^${SEG}(/${SEG})*$`);
/** Approach notes and other markdown, read-only in the playground. */
export const DOC_RE = new RegExp(`^(${SEG}/)+[\\w.-]+\\.md$`);
/** Standalone visualizer pages, opened in a new tab. */
export const VISUALIZER_RE = new RegExp(`^(${SEG}/)+[\\w.-]+-visualizer\\.html$`);
export const MAX_DEPTH = 6;
const NAME_RE = /^[A-Za-z][A-Za-z0-9_]*$/;
const RESERVED = new Set(
  'break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with yield let static await async of'.split(
    ' '
  )
);

export type Lang = 'ts' | 'js';

/** Returns an error message, or null when the new problem is valid. */
export function createError(folder: unknown, name: unknown, lang: unknown): string | null {
  if (typeof folder !== 'string' || !FOLDER_RE.test(folder)) return 'bad folder name';
  if (typeof name !== 'string' || !NAME_RE.test(name) || RESERVED.has(name))
    return 'bad problem name (use camelCase letters/digits)';
  if (lang !== 'ts' && lang !== 'js') return 'lang must be ts or js';
  return null;
}

/** The four paths a new problem would occupy; any existing one blocks creation. */
export function problemPaths(folder: string, name: string, lang: Lang) {
  const other: Lang = lang === 'ts' ? 'js' : 'ts';
  const impl = `${folder}/${name}.${lang}`;
  const test = `${folder}/${name}.test.${lang}`;
  return {
    impl,
    test,
    taken: [impl, test, `${folder}/${name}.${other}`, `${folder}/${name}.test.${other}`],
  };
}

export function templates(name: string, lang: Lang) {
  const ts = lang === 'ts';
  const impl = ts
    ? `export function ${name}(/* params */): unknown {\n  // TODO: implement\n  return undefined;\n}\n`
    : `export function ${name}(/* params */) {\n  // TODO: implement\n  return undefined;\n}\n`;
  const test =
    `import { describe, it, expect } from 'vitest';\n` +
    `import { ${name} } from './${name}.${lang}';\n\n` +
    `describe('${name}', () => {\n  it.todo('add test cases');\n\n` +
    `  // it('example', () => {\n  //   expect(${name}()).toEqual(undefined);\n  // });\n});\n`;
  return { impl, test };
}

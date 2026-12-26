// Deployed site (rohangautam.dev/dsa/): no server. Problem files are bundled at build time;
// edits and new problems live in this browser's localStorage and never leave it.
import learningDocs from 'virtual:learning-docs';
import visualizers from 'virtual:dsa-visualizers';
import { createError, problemPaths, templates } from '../rules.ts';
import type { FileApi } from './api.types.ts';

const PREFIX = '../../problems/';
const bundled: Record<string, string> = {};
for (const [key, source] of Object.entries(
  import.meta.glob<string>('../../problems/**/*.{js,ts}', {
    query: '?raw',
    import: 'default',
    eager: true,
  })
))
  bundled[key.slice(PREFIX.length)] = source;

// Notes load on demand, so they stay out of the initial bundle. A Learning release, when the
// build has one, replaces the `.md` files (docs/adr/0005).
const fileDocs: Record<string, () => Promise<string>> = {};
for (const [key, load] of Object.entries(
  import.meta.glob<string>('../../problems/**/*.md', { query: '?raw', import: 'default' })
))
  fileDocs[key.slice(PREFIX.length)] = load;
const docs = learningDocs ?? fileDocs;

const KEY = 'dsa-playground:edits:v1';
function edits(): Record<string, string> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    if (!parsed || typeof parsed !== 'object') return {};
    return Object.fromEntries(
      Object.entries(parsed).filter((e): e is [string, string] => typeof e[1] === 'string')
    );
  } catch {
    return {};
  }
}
const saveEdits = (next: Record<string, string>) => localStorage.setItem(KEY, JSON.stringify(next));
const all = () => ({ ...bundled, ...edits() });

export const api: FileApi = {
  storage: 'browser',
  async listFiles() {
    const files = Object.keys(all()).sort();
    const folders = new Set<string>();
    for (const f of files) {
      const parts = f.split('/').slice(0, -1);
      parts.forEach((_, i) => folders.add(parts.slice(0, i + 1).join('/')));
    }
    return { files, folders: [...folders].sort(), visualizers, docs: Object.keys(docs).sort() };
  },
  async readFile(path) {
    const doc = docs[path];
    if (doc) return doc();
    const content = all()[path];
    if (content === undefined) throw new Error('not found');
    return content;
  },
  async writeFile(path, content) {
    saveEdits({ ...edits(), [path]: content });
  },
  async createProblem(folder, name, lang) {
    const error = createError(folder, name, lang);
    if (error) throw new Error(error);
    const { impl, test, taken } = problemPaths(folder, name, lang);
    const current = all();
    if (taken.some((p) => p in current)) throw new Error('a file for this problem already exists');
    const t = templates(name, lang);
    saveEdits({ ...edits(), [impl]: t.impl, [test]: t.test });
    return { files: [impl, test] };
  },
};

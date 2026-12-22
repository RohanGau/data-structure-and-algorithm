// Repo-specific checks for data-structure-and-algorithm, loaded by check-agents.mjs (shared, keep it
// identical). Turns AGENTS.md "Coding standards" rules into errors so agents get told, not just asked.
// JS/TS test parity for solved problems lives in scripts/gate.mjs check.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const required = [];

const SOURCE = /\.(js|ts)$/;
const SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)['"](\.{1,2}\/[^'"]+)['"]/gm;
const ANY = /(?:[:<|&,(]|\bas)\s*any\b|\bany\s*\[\]/;

function walk(root, dir, out = []) {
  for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(root, rel, out);
    else if (SOURCE.test(e.name)) out.push(rel);
  }
  return out;
}

const stripComments = (text) =>
  text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, '')).replace(/^\s*\/\/.*$/gm, '');

export function check({ root, fail }) {
  for (const file of walk(root, 'problems')) {
    const text = readFileSync(join(root, file), 'utf8');
    for (const [, spec] of text.matchAll(SPECIFIER)) {
      if (!/\.(js|ts)$/.test(spec))
        fail(
          file,
          `relative import '${spec}' needs its .js or .ts extension (AGENTS.md Coding standards)`
        );
    }
    if (file.endsWith('.ts')) {
      stripComments(text)
        .split('\n')
        .forEach((line, i) => {
          if (ANY.test(line))
            fail(
              `${file}:${i + 1}`,
              `no \`any\` (AGENTS.md Coding standards); use unknown or a real type`
            );
        });
    }
  }
}

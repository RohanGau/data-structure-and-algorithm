#!/usr/bin/env node
// Quality gate that knows unfinished practice is normal (docs/adr/0001).
// Status per problem folder comes from docs/TRACKER.md: `solved` blocks, `wip` only reports.
// Usage: node scripts/gate.mjs check | typecheck | test
//   check      tracker rows point at real folders with a valid status, and solved rows have tests and an
//              approach note (*approach.md); warns on unlisted folders
//   typecheck  tsc on the playground and every solved folder (wip folders are skipped)
//   test       vitest on the playground and solved folders (must pass), then on wip folders (report only)
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const STATUSES = new Set(['solved', 'wip']);
const CODE = /\.(js|ts)$/;
const TEST = /\.test\.(js|ts)$/;
const APPROACH = /approach\.md$/;

function trackerRows() {
  const rows = [];
  const text = readFileSync(join(root, 'docs/TRACKER.md'), 'utf8');
  for (const line of text.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    const folder = cells[2]?.match(/^`(problems\/[^`]+)`$/)?.[1];
    if (folder) rows.push({ folder, status: cells[3] ?? '' });
  }
  return rows;
}

function playgroundTests() {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(rel);
      else if (TEST.test(e.name)) out.push(rel);
    }
  };
  if (existsSync(join(root, 'playground'))) walk('playground');
  return out;
}

function hasApproachNote(folder) {
  return readdirSync(join(root, folder)).some((f) => APPROACH.test(f));
}

/** Test files whose JS/TS twin is missing (AGENTS.md: JS and TS test files cover the same cases). */
function unpairedTests(files) {
  const set = new Set(files);
  return files
    .filter((f) => TEST.test(f))
    .filter(
      (f) => !set.has(f.endsWith('.ts') ? f.replace(/\.ts$/, '.js') : f.replace(/\.js$/, '.ts'))
    );
}

/** Folders that directly contain solution or test files, with those files. */
function problemFolders() {
  const found = new Map();
  const walk = (dir) => {
    for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(rel);
      else if (CODE.test(e.name)) found.set(dir, [...(found.get(dir) ?? []), rel]);
    }
  };
  walk('problems');
  return found;
}

function classify() {
  const errors = [];
  const warnings = [];
  const folders = problemFolders();
  const status = new Map();
  const rows = trackerRows();
  // The status rows stay in git after the Learning switch-over (docs/adr/0005): without them every
  // folder would count as wip and no test would block.
  if (!rows.length)
    errors.push(
      'docs/TRACKER.md has no status rows; the gate needs them to know which tests block'
    );
  for (const { folder, status: s } of rows) {
    if (!STATUSES.has(s))
      errors.push(`docs/TRACKER.md: ${folder} has status "${s}"; use solved or wip`);
    else if (!folders.has(folder)) errors.push(`docs/TRACKER.md: ${folder} has no .js/.ts files`);
    else if (status.has(folder)) errors.push(`docs/TRACKER.md: ${folder} is listed twice`);
    else if (s === 'solved' && !folders.get(folder).some((f) => TEST.test(f)))
      errors.push(
        `docs/TRACKER.md: ${folder} is solved but has no tests; add tests or mark it wip`
      );
    else if (s === 'solved' && !hasApproachNote(folder))
      errors.push(
        `docs/TRACKER.md: ${folder} is solved but has no approach note; add <name>-approach.md or mark it wip`
      );
    else if (s === 'solved' && unpairedTests(folders.get(folder)).length)
      errors.push(
        `${folder} is solved but these tests have no JS/TS twin: ${unpairedTests(folders.get(folder)).join(', ')}`
      );
    else status.set(folder, s);
  }
  for (const folder of folders.keys()) {
    if (!status.has(folder)) {
      warnings.push(`${folder} is not in docs/TRACKER.md; treated as wip`);
      status.set(folder, 'wip');
    }
  }
  const pick = (s, re) =>
    [...folders]
      .filter(([f]) => status.get(f) === s)
      .flatMap(([, files]) => files.filter((x) => re.test(x)));
  return { errors, warnings, status, pick };
}

const run = (cmd, args) => spawnSync(cmd, args, { cwd: root, stdio: 'inherit' }).status === 0;
const mode = process.argv[2];
const { errors, warnings, status, pick } = classify();
for (const w of warnings) console.warn(`gate: warning: ${w}`);
if (errors.length) {
  console.error(`gate: ${errors.length} problem(s)\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
const count = (s) => [...status.values()].filter((v) => v === s).length;

if (mode === 'check') {
  console.log(`gate: ok (${count('solved')} solved, ${count('wip')} wip)`);
} else if (mode === 'typecheck') {
  // A generated tsconfig narrows the root one to the playground plus solved folders.
  const cacheDir = join(root, 'node_modules/.cache/gate');
  mkdirSync(cacheDir, { recursive: true });
  const rel = (p) => relative(cacheDir, join(root, p));
  const include = [
    rel('playground/**/*.ts'),
    rel('playground/**/*.tsx'),
    ...pick('solved', /\.ts$/).map(rel),
  ];
  const config = join(cacheDir, 'tsconfig.solved.json');
  writeFileSync(
    config,
    JSON.stringify({ extends: rel('tsconfig.json'), include, exclude: [] }, null, 2)
  );
  console.log(`gate: typecheck playground + ${count('solved')} solved folder(s); wip skipped`);
  process.exit(run('pnpm', ['exec', 'tsc', '--noEmit', '-p', config]) ? 0 : 1);
} else if (mode === 'test') {
  const solved = [...playgroundTests(), ...pick('solved', TEST)];
  const wip = pick('wip', TEST);
  console.log(`gate: tests for playground + solved folders (${solved.length} files, blocking)`);
  const ok = solved.length === 0 || run('pnpm', ['exec', 'vitest', 'run', ...solved]);
  if (wip.length) {
    console.log(`\ngate: tests for wip folders (${wip.length} files, report only)`);
    run('pnpm', ['exec', 'vitest', 'run', '--reporter=dot', ...wip]);
  }
  if (!ok) console.error('\ngate: a solved problem fails its tests. Fix it or set it back to wip.');
  process.exit(ok ? 0 : 1);
} else {
  console.error('usage: gate.mjs check | typecheck | test');
  process.exit(2);
}

#!/usr/bin/env node
// Tells the Learning API (rohan-fullstack-lab ADR-0005) which units exist in this commit and
// whether their tests pass, so an Operator can mark a unit done only when CI agrees. Runs in
// GitHub Actions with `id-token: write`: the request carries a short-lived GitHub OIDC token, so
// no secret is stored. A unit is a folder with a non-test, non-demo source file directly in it
// (playground shell, unit.ts); its tests pass when it has tests and every one of them passed.
//
//   LEARNING_API_URL=https://api.example.com LEARNING_CONTENT_ROOT=src node scripts/learning-code-report.mjs
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const TEST = /\.test\.(ts|js)$/;
const DEMO = /\.demo\.(ts|js)$/;
const SOURCE = /\.(ts|js)$/;
const DEFAULT_AUDIENCE = 'https://api.rohangautam.dev/learning';

/** Unit folders under `root` (relative, `/`-separated) with their test files. */
export function findUnits(root) {
  const units = new Map();
  const walk = (dir) => {
    const entries = readdirSync(dir, { withFileTypes: true });
    const files = entries.filter((e) => e.isFile()).map((e) => e.name);
    const isUnit = files.some(
      (f) => SOURCE.test(f) && !f.endsWith('.d.ts') && !TEST.test(f) && !DEMO.test(f)
    );
    const key = relative(root, dir).split(sep).join('/');
    if (isUnit && key)
      units.set(
        key,
        files.filter((f) => TEST.test(f)).map((f) => join(dir, f))
      );
    for (const e of entries)
      if (e.isDirectory() && e.name !== 'node_modules' && !e.name.startsWith('.'))
        walk(join(dir, e.name));
  };
  walk(resolve(root));
  return units;
}

/** Per-unit result from a Vitest JSON report: every test file of the unit ran and passed. */
export function unitResults(units, report) {
  const byFile = new Map(
    report.testResults.map((r) => [
      resolve(r.name),
      r.status === 'passed' &&
        r.assertionResults.some((a) => a.status === 'passed') &&
        r.assertionResults.every((a) => a.status !== 'failed'),
    ])
  );
  return [...units]
    .map(([key, tests]) => ({
      key,
      testsPassing: tests.length > 0 && tests.every((t) => byFile.get(resolve(t)) === true),
    }))
    .sort((a, b) => (a.key < b.key ? -1 : 1));
}

async function oidcToken(audience) {
  const { ACTIONS_ID_TOKEN_REQUEST_URL: url, ACTIONS_ID_TOKEN_REQUEST_TOKEN: token } = process.env;
  if (!url || !token) throw new Error('no GitHub OIDC token: run in Actions with id-token: write');
  const res = await fetch(`${url}&audience=${encodeURIComponent(audience)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`OIDC token request: HTTP ${res.status}`);
  return (await res.json()).value;
}

async function main() {
  const root = process.env.LEARNING_CONTENT_ROOT;
  if (!root) throw new Error('LEARNING_CONTENT_ROOT is not set (src or problems)');
  const apiUrl = process.env.LEARNING_API_URL;
  if (!apiUrl) throw new Error('LEARNING_API_URL is not set');
  const commit = process.env.GITHUB_SHA;
  if (!commit) throw new Error('GITHUB_SHA is not set');

  const units = findUnits(root);
  const tests = [...units.values()].flat();
  const out = join(mkdtempSync(join(tmpdir(), 'learning-')), 'vitest.json');
  // Failing tests are a result to report, not a reason to stop.
  spawnSync('pnpm', ['exec', 'vitest', 'run', '--reporter=json', `--outputFile=${out}`, ...tests], {
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  const results = unitResults(units, JSON.parse(readFileSync(out, 'utf8')));
  const passing = results.filter((r) => r.testsPassing).length;
  console.log(`learning: ${results.length} units, ${passing} with passing tests`);

  const token = await oidcToken(process.env.LEARNING_OIDC_AUDIENCE || DEFAULT_AUDIENCE);
  const res = await fetch(new URL('/api/v1/learning/ci/code-report', apiUrl), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ commit, units: results }),
    signal: AbortSignal.timeout(30_000),
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`code report: HTTP ${res.status} ${body.slice(0, 300)}`);
  console.log(`learning: ${body}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`learning-code-report: ${err.message}`);
    process.exit(1);
  });
}

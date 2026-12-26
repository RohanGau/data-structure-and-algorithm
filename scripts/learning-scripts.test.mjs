import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { fetchRelease } from './fetch-learning-release.mjs';
import { findUnits, unitResults } from './learning-code-report.mjs';

const sha = (s) => createHash('sha256').update(s).digest('hex');
const respond =
  (body, etag, status = 200) =>
  async () =>
    new Response(body, { status, headers: etag ? { etag } : {} });

test('fetchRelease returns a release whose body matches its ETag', async () => {
  const body = JSON.stringify({ schemaVersion: 1, track: 'dsa', number: 3 });
  const got = await fetchRelease('https://api.test', 'dsa', {
    fetchImpl: respond(body, `W/"${sha(body)}"`),
  });
  assert.deepEqual(got, { body, number: 3 });
});

test('fetchRelease rejects a changed body, another track, an error status and plain http', async () => {
  const body = JSON.stringify({ track: 'js', number: 1 });
  await assert.rejects(
    fetchRelease('https://api.test', 'js', { fetchImpl: respond(body, `"${sha('other')}"`) }),
    /checksum mismatch/
  );
  await assert.rejects(
    fetchRelease('https://api.test', 'dsa', { fetchImpl: respond(body, `"${sha(body)}"`) }),
    /not a dsa release/
  );
  await assert.rejects(
    fetchRelease('https://api.test', 'js', { fetchImpl: respond('', '', 404) }),
    /HTTP 404/
  );
  await assert.rejects(fetchRelease('http://api.test', 'js'), /must use https/);
});

test('fetchRelease retries a waking or failing API with backoff, but not a missing release', async () => {
  const body = JSON.stringify({ track: 'dsa', number: 2 });
  const waits = [];
  const retry = { wait: async (ms) => waits.push(ms) };
  const answers = [
    () => Promise.reject(new Error('fetch failed')),
    () => new Response('', { status: 503 }),
    () => new Response(body, { status: 200, headers: { etag: `"${sha(body)}"` } }),
  ];
  const got = await fetchRelease('https://api.test', 'dsa', {
    fetchImpl: async () => answers.shift()(),
    retry,
  });
  assert.equal(got.number, 2);
  assert.deepEqual(waits, [2000, 4000]);

  let calls = 0;
  const answer = (status) => async () => (calls++, new Response('', { status }));
  await assert.rejects(
    fetchRelease('https://api.test', 'dsa', { fetchImpl: answer(502), retry }),
    /HTTP 502 \(gave up after 4 attempts\)/
  );
  assert.equal(calls, 4);
  calls = 0;
  await assert.rejects(
    fetchRelease('https://api.test', 'dsa', { fetchImpl: answer(404), retry }),
    /HTTP 404$/
  );
  assert.equal(calls, 1);
});

test('findUnits finds folders with a source file directly in them, and their tests', () => {
  const root = mkdtempSync(join(tmpdir(), 'units-'));
  const put = (p) => {
    mkdirSync(join(root, p, '..'), { recursive: true });
    writeFileSync(join(root, p), '');
  };
  put('array/two-sum/two-sum.ts');
  put('array/two-sum/two-sum.test.ts');
  put('array/two-sum/two-sum.test.js');
  put('array/README.md');
  put('graph/bfs/bfs.ts');
  put('graph/only-demo/x.demo.ts');
  put('graph/only-types/x.d.ts');
  const units = findUnits(root);
  assert.deepEqual([...units.keys()].sort(), ['array/two-sum', 'graph/bfs']);
  assert.deepEqual(units.get('array/two-sum').length, 2);
  assert.deepEqual(units.get('graph/bfs'), []);
});

test('unitResults passes a unit only when it has tests and all of them passed', () => {
  const units = new Map([
    ['a', ['/r/a/a.test.ts', '/r/a/a.test.js']],
    ['b', ['/r/b/b.test.ts']],
    ['c', []],
    ['d', ['/r/d/d.test.ts']],
  ]);
  const file = (name, status, ...tests) => ({
    name,
    status,
    assertionResults: tests.map((s) => ({ status: s })),
  });
  const report = {
    testResults: [
      file('/r/a/a.test.ts', 'passed', 'passed'),
      file('/r/a/a.test.js', 'passed', 'passed', 'skipped'),
      file('/r/b/b.test.ts', 'failed', 'passed', 'failed'),
    ],
  };
  assert.deepEqual(unitResults(units, report), [
    { key: 'a', testsPassing: true },
    { key: 'b', testsPassing: false },
    { key: 'c', testsPassing: false },
    { key: 'd', testsPassing: false },
  ]);
});

test('gate check fails when docs/TRACKER.md has no status rows', () => {
  // Code in both layouts (DSA problems/, JS src/), so the same test runs against either gate.
  const dir = mkdtempSync(join(tmpdir(), 'gate-'));
  for (const f of ['scripts', 'docs', 'problems/a', 'src/a/b'])
    mkdirSync(join(dir, f), { recursive: true });
  copyFileSync(
    join(dirname(fileURLToPath(import.meta.url)), 'gate.mjs'),
    join(dir, 'scripts/gate.mjs')
  );
  writeFileSync(join(dir, 'problems/a/a.ts'), 'export {};\n');
  writeFileSync(join(dir, 'src/a/b/b.ts'), 'export {};\n');
  writeFileSync(
    join(dir, 'docs/TRACKER.md'),
    '# Tracker\n\n| # | Folder | Status |\n| - | ------ | ------ |\n'
  );
  const run = spawnSync(process.execPath, [join(dir, 'scripts/gate.mjs'), 'check'], {
    encoding: 'utf8',
  });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /TRACKER\.md has no status rows/);
});

import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { joinSections, parseRelease, releaseDocs, releaseTracker, type Release } from './learning';
import { buildUnits } from './unit';
import { trackerPlugin } from './vite';

const release: Release = {
  schemaVersion: 1,
  track: 'dsa',
  number: 4,
  groups: [
    {
      key: 'trees',
      title: 'Trees',
      items: [
        {
          key: 'trees/depth',
          title: 'Max depth',
          group: 'trees',
          order: 0,
          progress: 'done',
          problem: 'Find the depth.',
          sections: [
            { title: '', body: '# Max depth\n\n' },
            { title: 'Idea', body: 'Recurse.\n' },
          ],
        },
        {
          key: 'trees/bfs',
          title: 'BFS',
          group: 'trees',
          order: 1,
          progress: 'todo',
          sections: [],
        },
      ],
    },
    {
      key: 'arrays',
      title: 'Arrays',
      items: [
        {
          key: 'arrays',
          title: 'Arrays',
          group: 'arrays',
          order: 0,
          progress: 'in_progress',
          sections: [],
        },
      ],
    },
  ],
};
const json = JSON.stringify(release);

describe('Learning release in the playground', () => {
  it('maps release order and progress onto TRACKER rows', () => {
    expect(releaseTracker(release, 'solved')).toEqual({
      'trees/depth': { title: 'Max depth', status: 'solved', order: 0 },
      'trees/bfs': { title: 'BFS', status: undefined, order: 1 },
      arrays: { title: 'Arrays', status: 'wip', order: 2 },
    });
  });

  it('adds the note and the problem as files of the unit, byte for byte', () => {
    expect(joinSections(release.groups[0]!.items[0]!.sections)).toBe(
      '# Max depth\n\n## Idea\nRecurse.\n'
    );
    expect(releaseDocs(release)).toEqual({
      'trees/depth/approach.md': '# Max depth\n\n## Idea\nRecurse.\n',
      'trees/depth/problem.md': 'Find the depth.',
    });
  });

  it('shows problem.md in Overview, not as a note', () => {
    const [unit] = buildUnits(
      { files: ['trees/depth/depth.ts', 'trees/depth/approach.md', 'trees/depth/problem.md'] },
      {}
    );
    expect(unit?.problemFile).toBe('trees/depth/problem.md');
    expect(unit?.docs.map((d) => d.path)).toEqual(['trees/depth/approach.md']);
  });

  it('rejects releases of another track, schema or with bad keys', () => {
    expect(parseRelease(json, 'dsa').number).toBe(4);
    expect(() => parseRelease(json, 'js')).toThrow(/track "dsa"/);
    expect(() =>
      parseRelease(json.replace('"schemaVersion":1', '"schemaVersion":2'), 'dsa')
    ).toThrow(/schemaVersion 2/);
    expect(() => parseRelease(json.replace('"trees/bfs"', '"../bfs"'), 'dsa')).toThrow(
      /folder path/
    );
    expect(() => parseRelease(json.replace('"trees/bfs"', '"arrays"'), 'dsa')).toThrow(/duplicate/);
  });

  it('serves the tracker and lazy notes from the release file', async () => {
    const file = join(mkdtempSync(join(tmpdir(), 'learning-')), 'dsa.json');
    writeFileSync(file, json);
    const plugin = trackerPlugin({
      file: 'missing.md',
      root: 'problems/',
      track: 'dsa',
      done: 'solved',
      release: file,
    });
    const load = (id: string) =>
      (plugin.load as (id: string) => string | undefined).call({ addWatchFile() {} }, id);
    const resolveId = (id: string) => (plugin.resolveId as (id: string) => string | undefined)(id);

    expect(load(resolveId('virtual:tracker')!)).toContain(
      '"trees/depth":{"title":"Max depth","status":"solved"'
    );
    const docs = load(resolveId('virtual:learning-docs')!);
    expect(docs).toContain('"trees/depth/approach.md": () => import("virtual:learning-doc/0")');
    expect(docs).toContain('"trees/depth/problem.md": () => import("virtual:learning-doc/1")');
    expect(load(resolveId('virtual:learning-doc/1')!)).toBe('export default "Find the depth.";');
  });

  it('keeps files as the source without a release', () => {
    const plugin = trackerPlugin({
      file: 'missing.md',
      root: 'problems/',
      track: 'dsa',
      done: 'solved',
      release: '',
    });
    const load = plugin.load as (id: string) => string | undefined;
    expect(load.call({}, '\0virtual:learning-docs')).toBe('export default null;');
  });
});

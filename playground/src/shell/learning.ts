/**
 * Units from a Learning release (rohan-fullstack-lab ADR-0005): the JSON snapshot the API
 * publishes for a track. It replaces docs/TRACKER.md (title, status, order) and the `.md` notes;
 * code, tests and visualizers still come from the repo. Runs in Node (vite.ts) and in tests.
 */
import type { TrackerRow } from './tracker';
import type { UnitStatus } from './unit';

export const RELEASE_SCHEMA_VERSION = 1;

interface ReleaseSection {
  title: string;
  body: string;
}

export interface ReleaseItem {
  key: string;
  title: string;
  group: string;
  order: number;
  sections: ReleaseSection[];
  progress: 'todo' | 'in_progress' | 'done';
  problem?: string;
}

export interface Release {
  schemaVersion: number;
  track: string;
  number: number;
  groups: { key: string; title: string; items: ReleaseItem[] }[];
}

/** File names a release adds to each unit folder; `unit.ts` treats `problem.md` as the Overview. */
export const RELEASE_NOTE = 'approach.md';
export const RELEASE_PROBLEM = 'problem.md';

/** Inverse of the API's `splitMarkdownSections`: the note exactly as it was written. */
export const joinSections = (sections: readonly ReleaseSection[]): string =>
  sections
    .map((s, i) => (i === 0 && s.title === '' ? s.body : `## ${s.title}\n${s.body}`))
    .join('');

function fail(message: string): never {
  throw new Error(`Learning release: ${message}`);
}

/** Parses and checks a release; throws on anything the playground cannot use. */
export function parseRelease(json: string, track: string): Release {
  const data = JSON.parse(json) as Partial<Release>;
  if (data.schemaVersion !== RELEASE_SCHEMA_VERSION)
    fail(
      `schemaVersion ${String(data.schemaVersion)}, the playground reads ${RELEASE_SCHEMA_VERSION}`
    );
  if (data.track !== track) fail(`track "${String(data.track)}", expected "${track}"`);
  if (typeof data.number !== 'number') fail('no release number');
  if (!Array.isArray(data.groups)) fail('no groups');
  const seen = new Set<string>();
  for (const g of data.groups)
    for (const item of g.items) {
      if (!/^[A-Za-z0-9][\w-]*(\/[A-Za-z0-9][\w-]*)*$/.test(item.key))
        fail(`key "${item.key}" is not a folder path`);
      if (seen.has(item.key)) fail(`duplicate key "${item.key}"`);
      seen.add(item.key);
    }
  return data as Release;
}

/**
 * TRACKER rows from a release: release order (groups, then items) is the sidebar order.
 * `done` is the site's word for a finished unit (`done` in JS, `solved` in DSA).
 */
export function releaseTracker(release: Release, done: UnitStatus): Record<string, TrackerRow> {
  const status: Record<ReleaseItem['progress'], UnitStatus | undefined> = {
    todo: undefined,
    in_progress: 'wip',
    done,
  };
  const out: Record<string, TrackerRow> = {};
  let order = 0;
  for (const g of release.groups)
    for (const item of g.items)
      out[item.key] = { title: item.title, status: status[item.progress], order: order++ };
  return out;
}

/** Markdown files a release adds, keyed by path relative to the content root. */
export function releaseDocs(release: Release): Record<string, string> {
  const out: Record<string, string> = {};
  for (const g of release.groups)
    for (const item of g.items) {
      const note = joinSections(item.sections);
      if (note) out[`${item.key}/${RELEASE_NOTE}`] = note;
      if (item.problem) out[`${item.key}/${RELEASE_PROBLEM}`] = item.problem;
    }
  return out;
}

/**
 * The unit model shared by both playgrounds. A unit is one folder with source files directly
 * in it: a topic in js-fundamentals (`src/core/throttle`), a problem in DSA (`problems/arrays`).
 * This is the same rule `scripts/gate.mjs` uses for TRACKER rows.
 */
import type { TrackerRow } from './tracker';

export type UnitStatus = 'done' | 'solved' | 'wip';

export interface Visualizer {
  label: string;
  path: string;
}

export interface Doc {
  label: string;
  path: string;
}

export interface Unit {
  /** Folder relative to the content root, e.g. `core/throttle`. Also the URL id. */
  id: string;
  /** Parent folder, or the unit itself when it sits at the top level. */
  group: string;
  title: string;
  status?: UnitStatus;
  /** Editable `.ts`/`.js` files directly in the folder. */
  files: string[];
  mainFile: string;
  testFile?: string;
  demoFile?: string;
  /** Markdown notes (`approach.md`, `*-approach.md`, other `.md`). */
  docs: Doc[];
  /** `problem.md`: the problem statement, shown in Overview instead of the leading comment. */
  problemFile?: string;
  visualizers: Visualizer[];
}

export interface Listing {
  /** Every content file relative to the root: `.ts`, `.js`, `.md`, `.html`. */
  files: string[];
}

const PROBLEM_FILE = 'problem.md';
const dirOf = (p: string) => p.slice(0, Math.max(0, p.lastIndexOf('/')));
const baseOf = (p: string) => p.slice(p.lastIndexOf('/') + 1);
export const isTestFile = (p: string) => /\.test\.(ts|js)$/.test(p);
export const isDemoFile = (p: string) => /\.demo\.(ts|js)$/.test(p);
const isSource = (p: string) => /\.(ts|js)$/.test(p) && !p.endsWith('.d.ts');
const words = (s: string) => s.replace(/[-_]/g, ' ').trim();

function docLabel(file: string): string {
  const name = baseOf(file).replace(/\.md$/, '');
  if (name === 'approach') return 'Approach';
  const label = words(name.replace(/-?approach$/, ''));
  return label ? label[0]!.toUpperCase() + label.slice(1) : 'Approach';
}

function visualizerLabel(file: string): string {
  const name = words(
    baseOf(file)
      .replace(/\.html$/, '')
      .replace(/-?visualizer$/, '')
  );
  return name ? `${name} visualizer` : 'Visualizer';
}

function pickMain(folder: string, sources: string[]): string {
  const plain = sources.filter((p) => !isTestFile(p) && !isDemoFile(p));
  const name = baseOf(folder);
  const ranked = [`${name}.ts`, 'index.ts', `${name}.js`, 'index.js'];
  for (const r of ranked) {
    const hit = plain.find((p) => baseOf(p) === r);
    if (hit) return hit;
  }
  return plain.find((p) => p.endsWith('.ts')) ?? plain[0] ?? sources[0]!;
}

/** Sibling test for a source file, same language first. */
export function testFor(file: string, files: string[]): string | undefined {
  const stem = file.replace(/\.(ts|js)$/, '');
  const [first, second] = file.endsWith('.js') ? ['js', 'ts'] : ['ts', 'js'];
  return [`${stem}.test.${first}`, `${stem}.test.${second}`].find((c) => files.includes(c));
}

/** Build units from a flat listing, ordered by TRACKER row order, then by id. */
export function buildUnits(listing: Listing, tracker: Record<string, TrackerRow>): Unit[] {
  const byFolder = new Map<string, string[]>();
  for (const f of listing.files) {
    const dir = dirOf(f);
    if (!dir) continue;
    let list = byFolder.get(dir);
    if (!list) byFolder.set(dir, (list = []));
    list.push(f);
  }
  const units: Unit[] = [];
  for (const [id, all] of byFolder) {
    // TypeScript before JavaScript, source before demo before test: the order you read a unit in.
    const rank = (p: string) =>
      (p.endsWith('.js') ? 4 : 0) + (isTestFile(p) ? 2 : isDemoFile(p) ? 1 : 0);
    const files = all.filter(isSource).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
    if (!files.some((p) => !isTestFile(p) && !isDemoFile(p))) continue;
    const mainFile = pickMain(id, files);
    const stem = mainFile.replace(/\.(ts|js)$/, '');
    const row = tracker[id];
    units.push({
      id,
      group: id.includes('/') ? dirOf(id) : id,
      title: row?.title ?? baseOf(id),
      status: row?.status,
      files,
      mainFile,
      testFile: testFor(mainFile, files),
      demoFile: [`${stem}.demo.ts`, `${stem}.demo.js`].find((c) => files.includes(c)),
      problemFile: all.find((p) => baseOf(p) === PROBLEM_FILE),
      docs: all
        .filter((p) => p.endsWith('.md') && baseOf(p) !== PROBLEM_FILE)
        .sort()
        .map((path) => ({ path, label: docLabel(path) })),
      visualizers: all
        .filter((p) => p.endsWith('.html'))
        .sort()
        .map((path) => ({ path, label: visualizerLabel(path) })),
    });
  }
  const order = (u: Unit) => tracker[u.id]?.order ?? Number.MAX_SAFE_INTEGER;
  return units.sort((a, b) => order(a) - order(b) || a.id.localeCompare(b.id));
}

/** Units grouped by `group`, groups in order of their first unit. */
export function groupUnits(units: Unit[]): { group: string; units: Unit[] }[] {
  const groups = new Map<string, Unit[]>();
  for (const u of units) {
    let list = groups.get(u.group);
    if (!list) groups.set(u.group, (list = []));
    list.push(u);
  }
  return [...groups].map(([group, list]) => ({ group, units: list }));
}

import type { UnitStatus } from './unit';

export interface TrackerRow {
  title: string;
  status?: UnitStatus;
  /** Row position in docs/TRACKER.md; drives sidebar order. */
  order: number;
}

const STATUSES: readonly string[] = ['done', 'solved', 'wip'];

/**
 * Parse the progress table in docs/TRACKER.md with the same rule as `scripts/gate.mjs`:
 * cell 1 is the title, cell 2 the backticked folder, cell 3 the status.
 * `root` (e.g. `src/` or `problems/`) is stripped so ids match unit ids.
 */
export function parseTracker(markdown: string, root: string): Record<string, TrackerRow> {
  const out: Record<string, TrackerRow> = {};
  let order = 0;
  for (const line of markdown.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    const folder = /^`([^`]+)`$/.exec(cells[2] ?? '')?.[1];
    if (!folder || !folder.startsWith(root)) continue;
    const id = folder.slice(root.length).replace(/\/$/, '');
    if (out[id]) continue;
    const status = cells[3] ?? '';
    out[id] = {
      title: cells[1] ?? id,
      status: STATUSES.includes(status) ? (status as UnitStatus) : undefined,
      order: order++,
    };
  }
  return out;
}

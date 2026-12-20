declare module 'virtual:tracker' {
  import type { TrackerRow } from './tracker';
  /** Rows of docs/TRACKER.md keyed by unit id (folder without the content root). */
  const tracker: Record<string, TrackerRow>;
  export default tracker;
}

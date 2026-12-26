declare module 'virtual:tracker' {
  import type { TrackerRow } from './tracker';
  /** Rows of docs/TRACKER.md keyed by unit id (folder without the content root). */
  const tracker: Record<string, TrackerRow>;
  export default tracker;
}
declare module 'virtual:learning-docs' {
  /** Notes from a Learning release by path relative to the content root, or null (files). */
  const docs: Record<string, () => Promise<string>> | null;
  export default docs;
}

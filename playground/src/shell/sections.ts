/** Section order is the same on every playground (docs/CONVENTIONS.md, "Playground shell"). */
export const SECTIONS = ['overview', 'code', 'run', 'tests', 'approach', 'visualizer'] as const;
export type Section = (typeof SECTIONS)[number];

export const SECTION_LABEL: Record<Section, string> = {
  overview: 'Overview',
  code: 'Code',
  run: 'Run',
  tests: 'Tests',
  approach: 'Approach',
  visualizer: 'Visualizer',
};

// Hashes from the old js-fundamentals tabs keep working.
const LEGACY: Record<string, Section> = { problem: 'overview', output: 'run' };

export const toSection = (s: string | undefined): Section | undefined =>
  s === undefined
    ? undefined
    : (SECTIONS as readonly string[]).includes(s)
      ? (s as Section)
      : LEGACY[s];

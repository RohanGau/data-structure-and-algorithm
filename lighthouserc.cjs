// Web Vitals gate (docs/adr/0003). Lighthouse mobile defaults (simulated slow 4G, 4x CPU), median
// of 3 runs per page, served by `wrangler dev` from the built dist/ with the production _headers.
// Pages: the playground plus every visualizer found in dist/, so new ones are covered. Run
// `pnpm build` first. TBT stands in for INP because a lab run has no real user input.
const { readdirSync } = require('node:fs');
const { join, relative } = require('node:path');

const PORT = 4600;
const dist = join(__dirname, 'dist');

function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? htmlFiles(join(dir, e.name))
      : e.name.endsWith('.html')
        ? [join(dir, e.name)]
        : []
  );
}

const base = `http://localhost:${PORT}/dsa/`;
const visualizers = htmlFiles(join(dist, 'problems'))
  .map(
    (f) =>
      base +
      relative(dist, f)
        .split('\\')
        .join('/')
        .replace(/\.html$/, '')
  )
  .sort();

function budgets({ tbt = 200, performance = 0.9, score = 'error' } = {}) {
  const median = { aggregationMethod: 'median-run' };
  return {
    'largest-contentful-paint': ['error', { maxNumericValue: 2500, ...median }],
    'cumulative-layout-shift': ['error', { maxNumericValue: 0.1, ...median }],
    'total-blocking-time': ['error', { maxNumericValue: tbt, ...median }],
    'first-contentful-paint': ['warn', { maxNumericValue: 1800, ...median }],
    'categories:performance': [score, { minScore: performance, ...median }],
    'categories:accessibility': ['error', { minScore: 0.95 }],
    'categories:best-practices': ['warn', { minScore: 0.9 }],
    'categories:seo': ['warn', { minScore: 0.9 }],
    'dom-size-insight': ['warn', { maxNumericValue: 800 }],
  };
}

module.exports = {
  ci: {
    collect: {
      startServerCommand: `pnpm exec wrangler dev --port ${PORT} --inspector-port ${PORT + 1000}`,
      startServerReadyPattern: 'Ready on',
      startServerReadyTimeout: 60000,
      url: [base, ...visualizers],
      numberOfRuns: 3,
      settings: { chromeFlags: '--no-sandbox' },
    },
    assert: {
      assertMatrix: [
        // Visualizers: plain HTML pages, strict Core Web Vitals budgets.
        { matchingUrlPattern: '/dsa/problems/', assertions: budgets() },
        // Playground: Monaco costs about 300 ms of main-thread parse on a slow phone, so TBT is
        // allowed up to Lighthouse's "poor" line (600 ms) until the editor is lazy-loaded (ADR-0003).
        // The performance score swings with that TBT on shared CI runners (0.84 to 0.95), so it
        // only warns here; LCP, CLS and TBT still block.
        {
          matchingUrlPattern: '/dsa/$',
          assertions: budgets({ tbt: 600, performance: 0.85, score: 'warn' }),
        },
      ],
    },
    upload: { target: 'filesystem', outputDir: './reports/vitals' },
  },
};

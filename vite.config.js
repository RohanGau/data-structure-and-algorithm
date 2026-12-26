import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fsPlugin, { staticSite } from './playground/fsPlugin.js';
import { trackerPlugin } from './playground/src/shell/vite.ts';

const tracker = trackerPlugin({
  file: 'docs/TRACKER.md',
  root: 'problems/',
  track: 'dsa',
  done: 'solved',
});

// `@/` is the UI source root in every repo (docs/CONVENTIONS.md, "UI library").
const alias = { '@': resolve('playground/src') };

export default defineConfig(({ command }) =>
  command === 'build'
    ? {
        // Deployed at rohangautam.dev/dsa/ (docs/adr/0002); must match assets.base_path in wrangler.toml.
        root: 'playground',
        base: '/dsa/',
        plugins: [react(), tailwindcss(), staticSite(), tracker],
        resolve: { alias },
        build: { outDir: resolve('dist'), emptyOutDir: true },
      }
    : {
        plugins: [react(), tailwindcss(), fsPlugin(), staticSite(), tracker],
        resolve: { alias },
        server: { open: '/playground/' },
        test: { include: ['**/*.test.{js,ts}'], exclude: ['node_modules/**'] },
      }
);

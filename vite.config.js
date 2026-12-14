import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import fsPlugin, { staticSite } from './playground/fsPlugin.js';

export default defineConfig(({ command }) =>
  command === 'build'
    ? {
        // Deployed at rohangautam.dev/dsa/ (docs/adr/0002); must match assets.base_path in wrangler.toml.
        root: 'playground',
        base: '/dsa/',
        plugins: [react(), staticSite()],
        build: { outDir: resolve('dist'), emptyOutDir: true },
      }
    : {
        plugins: [react(), fsPlugin(), staticSite()],
        server: { open: '/playground/' },
        test: { include: ['**/*.test.{js,ts}'], exclude: ['node_modules/**'] },
      }
);

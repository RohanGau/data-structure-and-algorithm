import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import fsPlugin from './playground/fsPlugin.js';

export default defineConfig({
  plugins: [react(), fsPlugin()],
  server: { open: '/playground/' },
  test: { include: ['**/*.test.{js,ts}'], exclude: ['node_modules/**'] },
});

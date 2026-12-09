import { defineConfig } from 'vitest/config';

export default defineConfig({
  server: { open: '/playground/' },
  test: { include: ['**/*.test.{js,ts}'], exclude: ['node_modules/**'] },
});

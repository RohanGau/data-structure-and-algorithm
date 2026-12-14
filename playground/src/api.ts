// `import.meta.env.DEV` is a build-time constant, so each build contains one implementation.
import type { FileApi } from './api.types.ts';

export type { FileList } from './api.types.ts';

const { api }: { api: FileApi } = import.meta.env.DEV
  ? await import('./api.dev.ts')
  : await import('./api.static.ts');

export const { storage, listFiles, readFile, writeFile, createProblem } = api;

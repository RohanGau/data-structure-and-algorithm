/// <reference types="node" />
// Vite plugin, runs in Node. Exposes docs/TRACKER.md to the playground as `virtual:tracker`.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { parseTracker } from './tracker.ts';

const ID = 'virtual:tracker';
const RESOLVED = '\0' + ID;

export function trackerPlugin({ file, root }: { file: string; root: string }): Plugin {
  const path = resolve(file);
  return {
    name: 'playground-tracker',
    resolveId: (id) => (id === ID ? RESOLVED : undefined),
    load(id) {
      if (id !== RESOLVED) return;
      this.addWatchFile(path);
      return `export default ${JSON.stringify(parseTracker(readFileSync(path, 'utf8'), root))};`;
    },
    configureServer(server) {
      server.watcher.add(path);
      server.watcher.on('change', (changed) => {
        if (resolve(changed) !== path) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}

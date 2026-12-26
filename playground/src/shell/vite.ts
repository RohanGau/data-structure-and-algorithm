/// <reference types="node" />
// Vite plugin, runs in Node. Exposes the unit list to the playground as `virtual:tracker`: from
// docs/TRACKER.md, or from a Learning release when LEARNING_RELEASE_FILE is set (CI downloads it).
// `virtual:learning-docs` is the release's notes, one lazy chunk each, or null without a release.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { parseRelease, releaseDocs, releaseTracker } from './learning.ts';
import { parseTracker } from './tracker.ts';
import type { UnitStatus } from './unit.ts';

const ID = 'virtual:tracker';
const DOCS = 'virtual:learning-docs';
const DOC = 'virtual:learning-doc/';

export interface TrackerOptions {
  file: string;
  root: string;
  /** Learning track of this repo, checked against the release. */
  track: string;
  /** The site's status for a finished unit. */
  done: UnitStatus;
  /** Path of a release JSON; defaults to LEARNING_RELEASE_FILE. */
  release?: string;
}

export function trackerPlugin(options: TrackerOptions): Plugin {
  const path = resolve(options.file);
  const releaseFile = options.release ?? process.env.LEARNING_RELEASE_FILE;
  const release = releaseFile
    ? parseRelease(readFileSync(resolve(releaseFile), 'utf8'), options.track)
    : undefined;
  const docs = release ? releaseDocs(release) : {};
  const docPaths = Object.keys(docs).sort();
  return {
    name: 'playground-tracker',
    resolveId(id) {
      if (id === ID || id === DOCS || id.startsWith(DOC)) return '\0' + id;
    },
    load(id) {
      if (id === '\0' + ID) {
        if (release)
          return `export default ${JSON.stringify(releaseTracker(release, options.done))};`;
        this.addWatchFile(path);
        return `export default ${JSON.stringify(parseTracker(readFileSync(path, 'utf8'), options.root))};`;
      }
      if (id === '\0' + DOCS) {
        if (!release) return 'export default null;';
        const entries = docPaths.map(
          (p, i) =>
            `${JSON.stringify(p)}: () => import(${JSON.stringify(DOC + i)}).then((m) => m.default)`
        );
        return `export default {\n${entries.join(',\n')}\n};`;
      }
      if (id.startsWith('\0' + DOC)) {
        const p = docPaths[Number(id.slice(1 + DOC.length))];
        if (p === undefined) return;
        return `export default ${JSON.stringify(docs[p])};`;
      }
    },
    configureServer(server) {
      if (release) return;
      server.watcher.add(path);
      server.watcher.on('change', (changed) => {
        if (resolve(changed) !== path) return;
        const mod = server.moduleGraph.getModuleById('\0' + ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}

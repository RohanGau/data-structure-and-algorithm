// Dev server: file API so the playground can list / read / save / create problem files.
// Build: `staticSite()` publishes the visualizer pages next to the bundled playground.
import fs from 'node:fs';
import path from 'node:path';
import {
  DOC_RE,
  FILE_RE,
  FOLDER_RE,
  MAX_DEPTH,
  VISUALIZER_RE,
  createError,
  problemPaths,
  templates,
} from './rules.ts';

// Every topic folder (arrays/, linked-list/, ...) lives inside this one directory.
// The playground discovers its contents dynamically, so there is no list to maintain.
export const PROBLEMS_DIR = 'problems';
let ROOT = path.resolve(process.cwd(), PROBLEMS_DIR);

const safePath = (rel, { docs = false } = {}) => {
  if (typeof rel !== 'string' || rel.includes('..')) return null;
  if (!FILE_RE.test(rel) && !(docs && DOC_RE.test(rel))) return null;
  if (!FOLDER_RE.test(rel.slice(0, rel.lastIndexOf('/')))) return null;
  const abs = path.resolve(ROOT, rel);
  return abs.startsWith(ROOT + path.sep) ? abs : null;
};

function list() {
  fs.mkdirSync(ROOT, { recursive: true });
  const folders = [];
  const files = [];
  const visualizers = [];
  const docs = [];
  const walk = (rel, depth) => {
    for (const d of fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
      const child = rel ? `${rel}/${d.name}` : d.name;
      if (d.isDirectory() && depth < MAX_DEPTH && FOLDER_RE.test(child)) {
        folders.push(child);
        walk(child, depth + 1);
      } else if (d.isFile() && rel && FILE_RE.test(child)) {
        files.push(child);
      } else if (d.isFile() && rel && VISUALIZER_RE.test(child)) {
        visualizers.push(child);
      } else if (d.isFile() && rel && DOC_RE.test(child)) {
        docs.push(child);
      }
    }
  };
  walk('', 0);
  return {
    folders: folders.sort(),
    files: files.sort(),
    visualizers: visualizers.sort(),
    docs: docs.sort(),
  };
}

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => {
      try {
        resolve(JSON.parse(data || '{}'));
      } catch (e) {
        reject(e);
      }
    });
  });

export default function fsPlugin() {
  return {
    name: 'dsa-fs',
    configResolved(config) {
      ROOT = path.resolve(config.root, PROBLEMS_DIR);
    },
    configureServer(server) {
      // Tell the open playground when files/folders change on disk (new topic, edited in another editor, ...).
      server.watcher.add(ROOT);
      server.watcher.on('all', (event, file) => {
        const rel = path.relative(ROOT, file);
        if (rel.startsWith('..') || path.isAbsolute(rel)) return;
        server.ws.send({
          type: 'custom',
          event: 'pg:fs',
          data: { event, path: rel.split(path.sep).join('/') },
        });
      });
      server.middlewares.use('/__fs', async (req, res) => {
        const url = new URL(req.url, 'http://x');
        const send = (code, body) => {
          res.statusCode = code;
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify(body));
        };
        try {
          if (req.method === 'POST') {
            // Block cross-site writes: require JSON content type (forces a CORS preflight we never grant) and a same-host Origin.
            const origin = req.headers.origin;
            const okOrigin = !origin || new URL(origin).host === req.headers.host;
            if (!okOrigin || !String(req.headers['content-type']).startsWith('application/json')) {
              return send(403, { error: 'forbidden' });
            }
          }
          if (req.method === 'GET' && url.pathname === '/list') return send(200, list());
          if (req.method === 'GET' && url.pathname === '/read') {
            const abs = safePath(url.searchParams.get('path'), { docs: true });
            if (!abs || !fs.existsSync(abs)) return send(404, { error: 'not found' });
            return send(200, { content: fs.readFileSync(abs, 'utf8') });
          }
          if (req.method === 'POST' && url.pathname === '/write') {
            const { path: rel, content } = await readBody(req);
            const abs = safePath(rel);
            if (!abs || typeof content !== 'string') return send(400, { error: 'bad path' });
            if (!fs.existsSync(path.dirname(abs)))
              return send(404, { error: 'topic folder not found' });
            fs.writeFileSync(abs, content);
            return send(200, { ok: true });
          }
          if (req.method === 'POST' && url.pathname === '/create') {
            const { folder, name, lang } = await readBody(req);
            const error = createError(folder, name, lang);
            if (error) return send(400, { error });
            const { impl: implRel, test: testRel, taken } = problemPaths(folder, name, lang);
            if (taken.some((p) => fs.existsSync(path.join(ROOT, p))))
              return send(409, { error: 'a file for this problem already exists' });
            fs.mkdirSync(path.join(ROOT, folder), { recursive: true });
            const t = templates(name, lang);
            fs.writeFileSync(path.join(ROOT, implRel), t.impl);
            fs.writeFileSync(path.join(ROOT, testRel), t.test);
            return send(200, { files: [implRel, testRel] });
          }
          send(404, { error: 'unknown route' });
        } catch (e) {
          send(500, { error: String(e) });
        }
      });
    },
  };
}

const VIRTUAL = 'virtual:dsa-visualizers';

// Same inline icon as playground/index.html, so no page asks the domain root for /favicon.ico.
const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230e7a3b'/%3E%3C/svg%3E";
const escapeAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Adds a meta description (from the page title) and an icon when a visualizer lacks them. */
export function withHead(html) {
  const tags = [];
  if (!/<meta\s+name=["']description["']/i.test(html)) {
    const title = /<title>([^<]*)<\/title>/i.exec(html)?.[1]?.trim() ?? 'DSA';
    tags.push(
      `<meta name="description" content="${escapeAttr(`${title}: step-by-step interactive walkthrough.`)}">`
    );
  }
  if (!/<link\s[^>]*rel=["'](?:shortcut )?icon["']/i.test(html))
    tags.push(`<link rel="icon" href="${FAVICON}">`);
  return tags.length ? html.replace(/<\/title>/i, (m) => `${m}\n  ${tags.join('\n  ')}`) : html;
}

/**
 * For the deployed site: exposes the visualizer list as `virtual:dsa-visualizers` and copies
 * every visualizer page to `<outDir>/problems/<same path>` so its relative links
 * to sibling visualizers keep working. `withHead` adds a description and icon if missing.
 */
export function staticSite() {
  const problemsDir = path.resolve(process.cwd(), PROBLEMS_DIR);
  return {
    name: 'dsa-static-site',
    resolveId: (id) => (id === VIRTUAL ? `\0${VIRTUAL}` : null),
    load(id) {
      if (id !== `\0${VIRTUAL}`) return null;
      return `export default ${JSON.stringify(list().visualizers)};`;
    },
    generateBundle() {
      for (const rel of list().visualizers)
        this.emitFile({
          type: 'asset',
          fileName: `problems/${rel}`,
          source: withHead(fs.readFileSync(path.join(problemsDir, rel), 'utf8')),
        });
    },
  };
}

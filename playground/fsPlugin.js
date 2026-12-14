// Dev-only file API so the playground can list / read / save / create problem files.
import fs from 'node:fs';
import path from 'node:path';

// Every topic folder (arrays/, linked-list/, ...) lives inside this one directory.
// The playground discovers its contents dynamically, so there is no list to maintain.
export const PROBLEMS_DIR = 'problems';
let ROOT = path.resolve(process.cwd(), PROBLEMS_DIR);
const RESERVED = new Set(
  'break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with yield let static await async of'.split(
    ' '
  )
);
const SEG = '[A-Za-z0-9][\\w-]*';
const FILE_RE = new RegExp(`^(${SEG}/)+[\\w.-]+\\.(js|ts)$`);
// A folder is one or more segments, so nested topics like linked-list/crud work.
const FOLDER_RE = new RegExp(`^${SEG}(/${SEG})*$`);
const MAX_DEPTH = 6;
const NAME_RE = /^[A-Za-z][A-Za-z0-9_]*$/;

const safePath = (rel) => {
  if (typeof rel !== 'string' || !FILE_RE.test(rel) || rel.includes('..')) return null;
  if (!FOLDER_RE.test(rel.slice(0, rel.lastIndexOf('/')))) return null;
  const abs = path.resolve(ROOT, rel);
  return abs.startsWith(ROOT + path.sep) ? abs : null;
};

function list() {
  fs.mkdirSync(ROOT, { recursive: true });
  const folders = [];
  const files = [];
  const walk = (rel, depth) => {
    for (const d of fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
      const child = rel ? `${rel}/${d.name}` : d.name;
      if (d.isDirectory() && depth < MAX_DEPTH && FOLDER_RE.test(child)) {
        folders.push(child);
        walk(child, depth + 1);
      } else if (d.isFile() && rel && FILE_RE.test(child)) {
        files.push(child);
      }
    }
  };
  walk('', 0);
  return { folders: folders.sort(), files: files.sort() };
}

const templates = (name, lang) => {
  const ts = lang === 'ts';
  const impl = ts
    ? `export function ${name}(/* params */): unknown {\n  // TODO: implement\n  return undefined;\n}\n`
    : `export function ${name}(/* params */) {\n  // TODO: implement\n  return undefined;\n}\n`;
  const test =
    `import { describe, it, expect } from 'vitest';\n` +
    `import { ${name} } from './${name}.${lang}';\n\n` +
    `describe('${name}', () => {\n  it.todo('add test cases');\n\n` +
    `  // it('example', () => {\n  //   expect(${name}()).toEqual(undefined);\n  // });\n});\n`;
  return { impl, test };
};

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
          event: 'dsa:fs',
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
            const abs = safePath(url.searchParams.get('path'));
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
            if (!FOLDER_RE.test(folder ?? '')) return send(400, { error: 'bad folder name' });
            if (!NAME_RE.test(name ?? '') || RESERVED.has(name))
              return send(400, { error: 'bad problem name (use camelCase letters/digits)' });
            if (lang !== 'ts' && lang !== 'js')
              return send(400, { error: 'lang must be ts or js' });
            const dir = path.join(ROOT, folder);
            const implRel = `${folder}/${name}.${lang}`;
            const testRel = `${folder}/${name}.test.${lang}`;
            const other = lang === 'ts' ? 'js' : 'ts';
            const taken = [
              implRel,
              testRel,
              `${folder}/${name}.${other}`,
              `${folder}/${name}.test.${other}`,
            ];
            if (taken.some((p) => fs.existsSync(path.join(ROOT, p))))
              return send(409, { error: 'a file for this problem already exists' });
            fs.mkdirSync(dir, { recursive: true });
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

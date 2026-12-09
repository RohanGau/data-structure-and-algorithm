import ts from 'typescript';

// Every non-test .js/.ts file in a topic folder (arrays/, linked-list/, ...) shows up here.
const files = import.meta.glob(
  ['/*/*.{js,ts}', '!/*/*.test.*', '!/node_modules/**', '!/playground/**'],
  { query: '?raw', import: 'default', eager: true },
);

const $ = (id) => document.getElementById(id);
const fileSel = $('file'), langSel = $('lang'), code = $('code'), out = $('out');

for (const path of Object.keys(files).sort()) fileSel.add(new Option(path.slice(1), path));
fileSel.add(new Option('(scratch)', ''), 0);
fileSel.selectedIndex = 0;

function load() {
  const path = fileSel.value;
  code.value = path ? files[path] : '// scratch pad\nconsole.log("hello");\n';
  if (path) langSel.value = path.endsWith('.ts') ? 'ts' : 'js';
}
fileSel.onchange = load;
load();

const HARNESS = `
const __post = (type, text) => parent.postMessage({ type, text }, '*');
const __fmt = (a) => typeof a === 'string' ? a : (() => { try { return JSON.stringify(a, null, 2) ?? String(a); } catch { return String(a); } })();
for (const k of ['log', 'info', 'warn', 'error']) console[k] = (...a) => __post(k, a.map(__fmt).join(' '));
window.addEventListener('error', (e) => __post('err', e.message));
window.addEventListener('unhandledrejection', (e) => __post('err', String(e.reason)));
const __eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
globalThis.test = globalThis.it = async (name, fn) => {
  try { await fn(); __post('pass', '✓ ' + name); } catch (e) { __post('fail', '✗ ' + name + ' — ' + e.message); }
};
globalThis.expect = (v) => ({
  toBe: (e) => { if (!Object.is(v, e)) throw new Error('expected ' + __fmt(e) + ', got ' + __fmt(v)); },
  toEqual: (e) => { if (!__eq(v, e)) throw new Error('expected ' + __fmt(e) + ', got ' + __fmt(v)); },
  toBeTruthy: () => { if (!v) throw new Error('expected truthy, got ' + __fmt(v)); },
});
`;

let frame;
function run() {
  out.textContent = '';
  let src = code.value;
  if (langSel.value === 'ts') {
    const r = ts.transpileModule(src, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
      reportDiagnostics: true,
    });
    const d = r.diagnostics?.[0];
    if (d) return print('err', 'TS syntax error: ' + ts.flattenDiagnosticMessageText(d.messageText, '\n'));
    src = r.outputText;
  }
  frame?.remove();
  frame = document.createElement('iframe');
  frame.sandbox = 'allow-scripts';
  frame.srcdoc = `<script>${HARNESS}<\/script><script type="module">${src.replace(/<\/script/gi, '<\\/script')}<\/script>`;
  document.body.append(frame);
}

function print(type, text) {
  const line = document.createElement('div');
  line.className = type === 'err' || type === 'error' ? 'err' : type;
  line.textContent = text;
  out.append(line);
}

window.addEventListener('message', (e) => {
  if (e.source === frame?.contentWindow) print(e.data.type, e.data.text);
});

$('run').onclick = run;
$('clear').onclick = () => (out.textContent = '');
code.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); run(); }
  if (e.key === 'Tab') {
    e.preventDefault();
    document.execCommand('insertText', false, '  ');
  }
});

import { useCallback, useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import { monaco } from './monaco';
import { createProblem, listFiles, readFile, storage, writeFile } from './api';
import { bundle } from './runner/compile';
import { runBundle } from './runner/run';
import { Check, Eye, Play, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { OutputPanel, type OutItem } from './components/OutputPanel';
import { Sidebar } from './components/Sidebar';

// vs-dark comments (#6A9955) are 4.2:1 on the editor background, under the 4.5:1 the vitals gate needs.
monaco.editor.defineTheme('dsa-dark', {
  base: 'vs-dark',
  inherit: true,
  rules: [{ token: 'comment', foreground: '7CA668' }],
  colors: {},
});

const MAX_ITEMS = 1000;
const uriOf = (path: string) => monaco.Uri.parse(`file:///${path}`);
const langOf = (path: string) => (path.endsWith('.ts') ? 'typescript' : 'javascript');
const isTest = (path: string) => /\.test\.(js|ts)$/.test(path);

function ensureModel(path: string, content: string) {
  const existing = monaco.editor.getModel(uriOf(path));
  if (existing) existing.setValue(content);
  else monaco.editor.createModel(content, langOf(path), uriOf(path));
}

function currentFiles(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of monaco.editor.getModels()) {
    if (m.uri.scheme === 'file') out[m.uri.path.slice(1)] = m.getValue();
  }
  return out;
}

function findTest(path: string, files: Record<string, string>): string | null {
  const base = path.replace(/\.(js|ts)$/, '');
  const ext = path.endsWith('.ts') ? 'ts' : 'js';
  const other = ext === 'ts' ? 'js' : 'ts';
  return (
    [`${base}.test.${ext}`, `${base}.test.${other}`].find((c) => files[c] !== undefined) ?? null
  );
}

const folderOf = (path: string) => path.slice(0, path.lastIndexOf('/'));
/** Visualizer pages that sit in the same folder as the open file. */
const visualizersFor = (path: string, all: string[]) =>
  path ? all.filter((v) => folderOf(v) === folderOf(path)) : [];
const visualizerLabel = (v: string) =>
  `${v
    .slice(v.lastIndexOf('/') + 1)
    .replace(/-visualizer\.html$/, '')
    .replace(/-/g, ' ')} visualizer`;

export function App() {
  const [folders, setFolders] = useState<string[]>([]);
  const [files, setFiles] = useState<string[]>([]);
  const [visualizers, setVisualizers] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [dirty, setDirty] = useState<Set<string>>(new Set());
  const [items, setItems] = useState<OutItem[]>([]);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState('');
  const saved = useRef<Record<string, string>>({});

  const refreshDirty = useCallback(() => {
    const now = currentFiles();
    setDirty(new Set(Object.keys(now).filter((p) => now[p] !== saved.current[p])));
  }, []);

  const doLoad = useCallback(
    async (select?: string) => {
      const list = await listFiles();
      // Only read files we haven't loaded yet, so unsaved edits in open models are never overwritten.
      for (const p of list.files.filter((f) => saved.current[f] === undefined)) {
        const content = await readFile(p);
        saved.current[p] = content;
        ensureModel(p, content);
      }
      for (const p of Object.keys(saved.current).filter((f) => !list.files.includes(f))) {
        delete saved.current[p]; // deleted on disk
        monaco.editor.getModel(uriOf(p))?.dispose();
      }
      setFolders(list.folders);
      setFiles(list.files);
      setVisualizers(list.visualizers);
      setCurrent(
        (c) =>
          select ??
          (list.files.includes(c) ? c : list.files.find((p) => !isTest(p)) || list.files[0] || '')
      );
      refreshDirty();
    },
    [refreshDirty]
  );

  // Serialize loads (initial, create, watcher events) so two never race on the same file.
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const load = useCallback(
    (select?: string) => {
      const run = queue.current.then(() => doLoad(select));
      queue.current = run.catch(() => {});
      return run;
    },
    [doLoad]
  );

  useEffect(() => {
    load().catch((e) => setStatus(String(e)));
  }, [load]);

  // Live updates: the dev server watches problems/ and tells us about added/removed/changed files.
  useEffect(() => {
    const hot = import.meta.hot;
    if (!hot) return;
    const onFs = async ({ event, path }: { event: string; path: string }) => {
      try {
        if (event === 'change' && saved.current[path] !== undefined) {
          const disk = await readFile(path);
          const model = monaco.editor.getModel(uriOf(path));
          const clean = model && model.getValue() === saved.current[path];
          saved.current[path] = disk;
          if (clean && model.getValue() !== disk) model.setValue(disk); // never clobber unsaved edits
          refreshDirty();
        } else if (event !== 'change') {
          await load();
        }
      } catch {
        /* file vanished mid-read; the next event will resync */
      }
    };
    hot.on('dsa:fs', onFs);
    return () => hot.off('dsa:fs', onFs);
  }, [load, refreshDirty]);

  const push = useCallback((m: OutItem) => {
    setItems((prev) => {
      if (prev.length === MAX_ITEMS)
        return [...prev, { type: 'info', text: `…output truncated at ${MAX_ITEMS} lines` }];
      return prev.length > MAX_ITEMS ? prev : [...prev, m];
    });
  }, []);

  const execute = useCallback(
    async (mode: 'file' | 'tests') => {
      if (!current || running) return;
      const all = currentFiles();
      let entry = current;
      if (mode === 'tests' && !isTest(current)) {
        const t = findTest(current, all);
        if (!t) {
          setItems([
            { type: 'error', text: `No ${current.replace(/\.(js|ts)$/, '.test.*')} found.` },
          ]);
          return;
        }
        entry = t;
      }
      setItems([]);
      setRunning(true);
      try {
        const code = await bundle(entry, all);
        const t0 = performance.now();
        const result = await runBundle(code, push);
        if (result === 'timeout')
          push({
            type: 'error',
            text: 'Timed out after 3s (infinite loop, or async work still pending). Worker killed.',
          });
        push({
          type: 'info',
          text: `${entry} finished in ${(performance.now() - t0).toFixed(0)}ms`,
        });
      } catch (e) {
        push({ type: 'error', text: (e as Error).message });
      } finally {
        setRunning(false);
      }
    },
    [current, running, push]
  );

  const save = useCallback(async () => {
    const m = monaco.editor.getModel(uriOf(current));
    if (!m) return;
    const value = m.getValue(); // snapshot: keystrokes typed during the write stay dirty
    await writeFile(current, value);
    saved.current[current] = value;
    refreshDirty();
    setStatus(storage === 'browser' ? `saved ${current} in this browser` : `saved ${current}`);
  }, [current, refreshDirty]);

  // Editor commands are registered once; keep them pointing at the latest handlers.
  const actions = useRef({ run: () => {}, tests: () => {}, save: () => {} });
  actions.current = {
    run: () => void execute('file'),
    tests: () => void execute('tests'),
    save: () => void save().catch((e) => setStatus(String(e))),
  };

  const create = async (folder: string, name: string, lang: 'ts' | 'js') => {
    const { files: created } = await createProblem(folder, name, lang);
    await load(created[0]);
  };

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-12 flex-none items-center gap-2.5 overflow-x-auto border-b bg-card px-3 whitespace-nowrap">
        <strong className="shrink-0">DSA Playground</strong>
        <span className="ml-2 min-w-0 flex-1 truncate font-mono text-muted-foreground">
          {current}
          {dirty.has(current) && ' ●'}
        </span>
        <Button
          size="sm"
          className="bg-success text-success-foreground hover:bg-success/90"
          disabled={running || !current}
          onClick={() => actions.current.run()}
        >
          <Play /> Run
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={running || !current}
          onClick={() => actions.current.tests()}
        >
          <Check /> Run tests
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={!dirty.has(current)}
          onClick={() => actions.current.save()}
        >
          <Save /> Save
        </Button>
        {visualizersFor(current, visualizers).map((v) => (
          <Button key={v} asChild size="sm" variant="outline">
            <a
              href={`${import.meta.env.BASE_URL}problems/${v}`}
              target="_blank"
              rel="noopener"
              title={`Open ${v} in a new tab`}
            >
              <Eye /> {visualizerLabel(v)}
            </a>
          </Button>
        ))}
        <span className="shrink-0 text-xs text-muted-foreground">
          {status || (storage === 'browser' ? 'Edits are saved in this browser only.' : '')}
        </span>
      </header>
      <div className="grid min-h-0 flex-1 grid-cols-[240px_1fr]">
        <Sidebar
          folders={folders}
          files={files}
          current={current}
          dirty={dirty}
          onSelect={setCurrent}
          onCreate={create}
        />
        <main className="grid min-h-0 min-w-0 grid-rows-[1fr_38%]">
          <div className="min-h-0">
            {current && (
              <Editor
                theme="dsa-dark"
                path={`file:///${current}`}
                language={langOf(current)}
                onChange={refreshDirty}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  tabSize: 2,
                  automaticLayout: true,
                }}
                onMount={(editor, m) => {
                  const { KeyMod, KeyCode } = m;
                  editor.addCommand(KeyMod.CtrlCmd | KeyCode.Enter, () => actions.current.run());
                  editor.addCommand(KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.Enter, () =>
                    actions.current.tests()
                  );
                  editor.addCommand(KeyMod.CtrlCmd | KeyCode.KeyS, () => actions.current.save());
                }}
              />
            )}
          </div>
          <OutputPanel items={items} running={running} />
        </main>
      </div>
    </div>
  );
}

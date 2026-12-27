import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { Check, Play, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Markdown, OverviewView } from './DocView';
import { EmptyState, Loading } from './EmptyState';
import type { EditorActions } from './editor/MonacoEditor';
import { OutputPanel, type OutItem } from './OutputPanel';
import type { Vfs } from './runner/virtualFs';
import { SECTION_LABEL, SECTIONS, type Section } from './sections';
import { Sidebar, type SidebarView } from './Sidebar';
import { StatusBadge } from './StatusBadge';
import { TopBar, type Site } from './TopBar';
import type { TrackerRow } from './tracker';
import { buildUnits, isDemoFile, isTestFile, testFor, type Listing, type Unit } from './unit';
import { useRoute } from './useRoute';
import { VisualizerView } from './VisualizerView';
import { Workspace } from './workspace';

const MonacoEditor = lazy(() => import('./editor/MonacoEditor'));

export interface FsEvent {
  event: 'add' | 'change' | 'unlink';
  path: string;
}

/** Where content files live. Paths are relative to the content root (`src/`, `problems/`). */
export interface PlaygroundSource {
  /** `disk`: the dev server writes files. `browser`: the static site keeps edits in localStorage. */
  storage: 'disk' | 'browser';
  list(): Promise<Listing>;
  read(path: string): Promise<string>;
  write(path: string, content: string): Promise<unknown>;
  /** Dev only: file watcher events. Returns an unsubscribe function. */
  watch?(onEvent: (e: FsEvent) => void): () => void;
}

export interface PlaygroundConfig {
  site: Site;
  title: string;
  /** Content root folder name, shown in the Files view. */
  root: string;
  source: PlaygroundSource;
  tracker: Record<string, TrackerRow>;
  visualizerUrl(path: string): string;
  /** Bare modules for the runner, e.g. `{ '@pg/demo': source }`. */
  modules?: Record<string, string>;
  /** Worker time limit for one run. */
  timeoutMs: number;
  /** Generated Run entry (e.g. a demo runner). Undefined runs the open source file. */
  runEntry?(unit: Unit, file: string): { path: string; source: string } | undefined;
  /** Shown above the unit list, e.g. "+ New problem". `reload` re-lists files and can select one. */
  sidebarActions?(api: { reload(select?: string): Promise<void> }): ReactNode;
  /** Extra content under the Tests output, e.g. a live Vitest report in dev. */
  testsExtra?(unit: Unit): ReactNode;
  unitBadge?(unit: Unit): ReactNode;
}

type Runs = Record<'run' | 'tests', { items: OutItem[]; running: boolean; key?: string }>;
const MAX_ITEMS = 1000;
const IDLE = {
  run: 'Run the unit with ⌘/Ctrl+Enter.',
  tests: 'Run the tests with ⌘/Ctrl+Shift+Enter.',
};

/** Read one file through the workspace, as React state. */
function useFile(ws: Workspace, path: string | undefined) {
  useSyncExternalStore(ws.subscribe, ws.getVersion);
  const [error, setError] = useState<string>();
  useEffect(() => {
    setError(undefined);
    if (path) ws.load(path).catch((e: unknown) => setError(String(e)));
  }, [ws, path]);
  return { content: path ? ws.peek(path) : undefined, error };
}

export function Playground(config: PlaygroundConfig) {
  const { source } = config;
  const ws = useMemo(() => new Workspace(source), [source]);
  useSyncExternalStore(ws.subscribe, ws.getVersion);

  const [listing, setListing] = useState<Listing>();
  const [listError, setListError] = useState<string>();
  const units = useMemo(
    () => (listing ? buildUnits(listing, config.tracker) : []),
    [listing, config.tracker]
  );
  const [route, go] = useRoute();
  const unit = units.find((u) => u.id === route.id) ?? units[0];
  const section = route.section;

  const [activeFile, setActiveFile] = useState<Record<string, string>>({});
  const file = unit ? (activeFile[unit.id] ?? unit.mainFile) : undefined;
  const [view, setView] = useState<SidebarView>('units');
  const [menu, setMenu] = useState(false);
  const [status, setStatus] = useState('');
  const [doc, setDoc] = useState(0);
  const [vis, setVis] = useState(0);

  const reload = useCallback(
    async (select?: string) => {
      const next = await source.list();
      setListing(next);
      if (select) {
        const id = select.slice(0, select.lastIndexOf('/'));
        setActiveFile((a) => ({ ...a, [id]: select }));
        go({ id, section: 'code' });
      }
    },
    [source, go]
  );
  useEffect(() => {
    reload().catch((e: unknown) => setListError(String(e)));
  }, [reload]);

  // Canonical URL once units are known (e.g. `#/` → `#/core/compose/overview`).
  useEffect(() => {
    if (unit && route.id !== unit.id) go({ id: unit.id, section }, true);
  }, [unit, route.id, section, go]);

  useEffect(() => {
    setDoc(0);
    setVis(0);
  }, [unit?.id]);

  useEffect(
    () =>
      source.watch?.(async ({ event, path }) => {
        try {
          if (event === 'change') {
            if (ws.peek(path) !== undefined) ws.diskChanged(path, await source.read(path));
          } else {
            if (event === 'unlink') ws.forget(path);
            setListing(await source.list());
          }
        } catch {
          /* file vanished mid-read; the next event resyncs */
        }
      }),
    [source, ws]
  );

  const [runs, setRuns] = useState<Runs>({
    run: { items: [], running: false },
    tests: { items: [], running: false },
  });

  const execute = useCallback(
    async (kind: 'run' | 'tests') => {
      if (!unit || !file || !listing) return;
      let entry: { path: string; source?: string } | undefined;
      if (kind === 'tests') {
        const t = isTestFile(file) ? file : (testFor(file, unit.files) ?? unit.testFile);
        entry = t ? { path: t } : undefined;
      } else {
        const runFile = isTestFile(file) || isDemoFile(file) ? unit.mainFile : file;
        entry = config.runEntry?.(unit, runFile) ?? { path: runFile };
      }
      const key = `${unit.id}:${file}`;
      const set = (fn: (r: Runs[typeof kind]) => Runs[typeof kind]) =>
        setRuns((all) => ({ ...all, [kind]: fn(all[kind]) }));
      if (!entry) {
        set(() => ({
          key,
          running: false,
          items: [{ type: 'info', text: `No test file next to ${file}.` }],
        }));
        return;
      }
      const push = (m: OutItem) =>
        set((r) => ({
          ...r,
          items:
            r.items.length > MAX_ITEMS
              ? r.items
              : r.items.length === MAX_ITEMS
                ? [...r.items, { type: 'info', text: `…output truncated at ${MAX_ITEMS} lines` }]
                : [...r.items, m],
        }));
      set(() => ({ key, running: true, items: [] }));
      const known = new Set(listing.files);
      const generated = entry.source;
      const vfs: Vfs = {
        has: (p) => known.has(p) || (generated !== undefined && p === entry.path),
        read: (p) => (generated !== undefined && p === entry.path ? generated : ws.load(p)),
      };
      try {
        const [{ bundle }, { runBundle }] = await Promise.all([
          import('./runner/compile'),
          import('./runner/run'),
        ]);
        const code = await bundle(entry.path, vfs, { modules: config.modules });
        const t0 = performance.now();
        const result = await runBundle(code, push, config.timeoutMs);
        if (result === 'timeout')
          push({
            type: 'error',
            text: `Timed out after ${config.timeoutMs / 1000}s (infinite loop, or async work still pending). Worker killed.`,
          });
        push({
          type: 'info',
          text: `${generated !== undefined ? file : entry.path} finished in ${(performance.now() - t0).toFixed(0)}ms`,
        });
      } catch (e) {
        push({ type: 'error', text: (e as Error).message });
      } finally {
        set((r) => ({ ...r, running: false }));
      }
    },
    [unit, file, listing, config, ws]
  );

  // Run and Tests run once when opened for a file, so the section never starts empty.
  useEffect(() => {
    if (section !== 'run' && section !== 'tests') return;
    const r = runs[section];
    if (!r.running && r.key !== `${unit?.id}:${file}`) void execute(section);
  }, [section, unit?.id, file, runs, execute]);

  const save = useCallback(async () => {
    if (!file || !ws.isDirty(file)) return;
    try {
      await ws.save(file);
      setStatus(source.storage === 'browser' ? `Saved ${file} in this browser.` : `Saved ${file}.`);
    } catch (e) {
      setStatus(String(e));
    }
  }, [file, ws, source.storage]);

  const actions = useRef<EditorActions>({ run() {}, tests() {}, save() {} });
  actions.current = {
    run: () => {
      go({ id: unit?.id, section: 'run' });
      void execute('run');
    },
    tests: () => {
      go({ id: unit?.id, section: 'tests' });
      void execute('tests');
    },
    save: () => void save(),
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      if ((e.target as Element | null)?.closest?.('.monaco-editor')) return; // Monaco has its own bindings
      if (e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) actions.current.tests();
        else actions.current.run();
      } else if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        actions.current.save();
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const main = useFile(ws, unit?.mainFile);
  const note = unit?.docs[Math.min(doc, unit.docs.length - 1)];
  const noteFile = useFile(
    ws,
    section === 'approach' || section === 'overview' ? note?.path : undefined
  );
  const problem = useFile(ws, section === 'overview' ? unit?.problemFile : undefined);
  const code = useFile(ws, section === 'code' ? file : undefined);
  const dirty = useCallback((p: string) => ws.isDirty(p), [ws]);

  const pick = (fn: () => void) => () => {
    fn();
    setMenu(false);
  };

  const body = (): ReactNode => {
    if (listError)
      return (
        <EmptyState title="Could not list files" tone="error">
          {listError}
        </EmptyState>
      );
    if (!listing) return <Loading />;
    if (!unit)
      return (
        <EmptyState title="Nothing here yet">
          Add a folder with a source file under <code>{config.root}/</code>.
        </EmptyState>
      );
    switch (section) {
      case 'overview':
        if (main.error)
          return (
            <EmptyState title="Could not read file" tone="error">
              {main.error}
            </EmptyState>
          );
        if (
          main.content === undefined ||
          (note && noteFile.content === undefined && !noteFile.error) ||
          (unit.problemFile && problem.content === undefined && !problem.error)
        )
          return <Loading />;
        return (
          <OverviewView
            source={main.content}
            note={noteFile.content}
            problem={problem.content}
            mainFile={unit.mainFile}
          />
        );
      case 'code':
        return (
          <div className="flex h-full min-h-[420px] flex-col gap-2">
            <FilePicker
              files={unit.files}
              current={file!}
              dirty={dirty}
              onPick={(f) => setActiveFile((a) => ({ ...a, [unit.id]: f }))}
              prefix={unit.id}
            />
            <div className="min-h-0 flex-1 overflow-hidden rounded-md border">
              {code.error ? (
                <EmptyState title="Could not read file" tone="error">
                  {code.error}
                </EmptyState>
              ) : code.content === undefined ? (
                <Loading />
              ) : (
                <Suspense fallback={<Loading />}>
                  <MonacoEditor
                    path={file!}
                    value={code.content}
                    onChange={(v) => ws.edit(file!, v)}
                    actions={actions}
                    modules={config.modules}
                  />
                </Suspense>
              )}
            </div>
          </div>
        );
      case 'run':
      case 'tests':
        return (
          <div className="grid gap-4">
            <OutputPanel
              items={runs[section].items}
              running={runs[section].running}
              idle={IDLE[section]}
            />
            {section === 'tests' && config.testsExtra?.(unit)}
          </div>
        );
      case 'approach':
        if (!note)
          return (
            <EmptyState title="No approach note yet">
              Add <code>approach.md</code> (or <code>*-approach.md</code>) to{' '}
              <code>
                {config.root}/{unit.id}/
              </code>
              .
            </EmptyState>
          );
        return (
          <div className="grid gap-3">
            {unit.docs.length > 1 && (
              <Picker items={unit.docs.map((d) => d.label)} current={doc} onPick={setDoc} />
            )}
            {noteFile.error ? (
              <EmptyState title="Could not read note" tone="error">
                {noteFile.error}
              </EmptyState>
            ) : noteFile.content === undefined ? (
              <Loading />
            ) : (
              <Markdown source={noteFile.content} />
            )}
          </div>
        );
      case 'visualizer': {
        const v = unit.visualizers[Math.min(vis, unit.visualizers.length - 1)];
        if (!v)
          return (
            <EmptyState title="No visualizer yet">
              Add a <code>*visualizer.html</code> page to{' '}
              <code>
                {config.root}/{unit.id}/
              </code>
              .
            </EmptyState>
          );
        return (
          <div className="flex h-full flex-col gap-3">
            {unit.visualizers.length > 1 && (
              <Picker items={unit.visualizers.map((x) => x.label)} current={vis} onPick={setVis} />
            )}
            <VisualizerView visualizer={v} url={config.visualizerUrl(v.path)} />
          </div>
        );
      }
    }
  };

  const busy = runs.run.running || runs.tests.running;
  return (
    <div className="flex h-full flex-col overflow-clip">
      <TopBar site={config.site} title={config.title} onMenu={() => setMenu((m) => !m)}>
        <span className="hidden truncate text-xs text-muted-foreground lg:inline">
          {status || (source.storage === 'browser' ? 'Edits are saved in this browser only.' : '')}
        </span>
      </TopBar>
      <div className="relative flex min-h-0 flex-1">
        {menu && (
          <button
            type="button"
            aria-label="Close navigation"
            className="fixed inset-0 top-12 z-30 bg-black/50 md:hidden"
            onClick={() => setMenu(false)}
          />
        )}
        <aside
          className={cn(
            'z-40 w-64 flex-none border-r bg-card',
            menu ? 'fixed inset-y-0 top-12 left-0' : 'hidden',
            'md:static md:block'
          )}
        >
          <Sidebar
            view={view}
            onView={setView}
            units={units}
            root={config.root}
            currentUnit={unit?.id}
            currentFile={file}
            dirty={dirty}
            onUnit={(id) => pick(() => go({ id, section }))()}
            onFile={(f) =>
              pick(() => {
                const id = f.slice(0, f.lastIndexOf('/'));
                setActiveFile((a) => ({ ...a, [id]: f }));
                go({ id, section: 'code' });
              })()
            }
            unitBadge={config.unitBadge}
            actions={config.sidebarActions?.({ reload })}
          />
        </aside>
        <main className="flex min-w-0 flex-1 flex-col">
          {unit && (
            <div className="flex flex-none flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2">
              <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
                <div className="flex items-center gap-2">
                  <span className="hidden shrink-0 text-sm text-muted-foreground sm:inline">
                    {unit.group} /
                  </span>
                  <h1 className="truncate text-base font-semibold">{unit.title}</h1>
                  <StatusBadge status={unit.status} label />
                </div>
                <div className="truncate font-mono text-xs text-muted-foreground">
                  {config.root}/{file}
                  {file && ws.isDirty(file) && ' ●'}
                </div>
              </div>
              <Button
                size="sm"
                className="bg-success text-success-foreground hover:bg-success/90"
                disabled={busy}
                title="Run (⌘/Ctrl+Enter)"
                onClick={() => actions.current.run()}
              >
                <Play /> Run
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={busy}
                title="Run tests (⌘/Ctrl+Shift+Enter)"
                onClick={() => actions.current.tests()}
              >
                <Check /> Run tests
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={!file || !ws.isDirty(file)}
                title="Save (⌘/Ctrl+S)"
                onClick={() => actions.current.save()}
              >
                <Save /> Save
              </Button>
            </div>
          )}
          {unit && (
            <div
              role="tablist"
              aria-label="Sections"
              className="flex flex-none gap-1 overflow-x-auto border-b px-3"
            >
              {SECTIONS.map((s) => (
                <a
                  key={s}
                  role="tab"
                  aria-selected={s === section}
                  href={`#/${unit.id}/${s}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go({ id: unit.id, section: s });
                  }}
                  className={cn(
                    '-mb-px border-b-2 border-transparent px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50',
                    s === section && 'border-primary text-foreground'
                  )}
                >
                  {SECTION_LABEL[s]}
                  {s === 'approach' && unit.docs.length === 0 && (
                    <span className="sr-only"> (empty)</span>
                  )}
                </a>
              ))}
            </div>
          )}
          {/* New element once the header appears, so the loading panel is not shifted down (CLS). */}
          <div
            key={unit ? 'unit' : 'none'}
            role="tabpanel"
            className="relative min-h-0 flex-1 overflow-auto p-4"
          >
            {body()}
          </div>
        </main>
      </div>
    </div>
  );
}

function Picker({
  items,
  current,
  onPick,
}: {
  items: string[];
  current: number;
  onPick(i: number): void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((label, i) => (
        <Button
          key={i}
          size="sm"
          variant={i === current ? 'secondary' : 'ghost'}
          aria-pressed={i === current}
          className="capitalize"
          onClick={() => onPick(i)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}

function FilePicker({
  files,
  current,
  dirty,
  onPick,
  prefix,
}: {
  files: string[];
  current: string;
  dirty(path: string): boolean;
  onPick(path: string): void;
  prefix: string;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {files.map((f) => (
        <Button
          key={f}
          size="sm"
          variant={f === current ? 'secondary' : 'ghost'}
          aria-pressed={f === current}
          className="font-mono text-xs"
          onClick={() => onPick(f)}
        >
          {f.slice(prefix.length + 1)}
          {dirty(f) && ' ●'}
        </Button>
      ))}
    </div>
  );
}

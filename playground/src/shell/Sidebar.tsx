import { useMemo, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { StatusBadge } from './StatusBadge';
import { groupUnits, isTestFile, type Unit } from './unit';

export type SidebarView = 'units' | 'files';

interface Props {
  view: SidebarView;
  onView(view: SidebarView): void;
  units: Unit[];
  /** Folder label for the Files view, e.g. `src` or `problems`. */
  root: string;
  currentUnit?: string;
  currentFile?: string;
  dirty: (path: string) => boolean;
  onUnit(id: string): void;
  onFile(path: string): void;
  unitBadge?: (unit: Unit) => ReactNode;
  actions?: ReactNode;
}

const item =
  'flex w-full min-h-7 items-center gap-2 rounded-sm py-1 pr-2 text-left text-sm outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50';

export function Sidebar(p: Props) {
  const groups = useMemo(() => groupUnits(p.units), [p.units]);
  const folders = useMemo(() => [...p.units].sort((a, b) => a.id.localeCompare(b.id)), [p.units]);
  return (
    <nav aria-label="Units" className="flex h-full min-h-0 flex-col">
      <div role="tablist" className="m-2 grid grid-cols-2 rounded-md bg-muted p-0.5 text-sm">
        {(['units', 'files'] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={p.view === v}
            onClick={() => p.onView(v)}
            className={cn(
              'rounded px-2 py-1 font-medium text-muted-foreground capitalize outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
              p.view === v && 'bg-background text-foreground shadow-sm'
            )}
          >
            {v}
          </button>
        ))}
      </div>
      {p.actions && <div className="px-2">{p.actions}</div>}
      <div className="relative min-h-0 flex-1 overflow-auto px-2 pb-4">
        {p.view === 'units'
          ? groups.map(({ group, units }) => (
              <section key={group} className="mt-3">
                <h2 className="px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {group}
                </h2>
                {units.map((u) => (
                  <button
                    type="button"
                    key={u.id}
                    aria-current={u.id === p.currentUnit ? 'page' : undefined}
                    className={cn(
                      item,
                      'pl-3',
                      u.id === p.currentUnit && 'bg-accent text-accent-foreground'
                    )}
                    onClick={() => p.onUnit(u.id)}
                  >
                    <StatusBadge status={u.status} />
                    <span className="min-w-0 flex-1 truncate">{u.title}</span>
                    {u.files.some(p.dirty) && <span aria-label="unsaved changes">●</span>}
                    {p.unitBadge?.(u)}
                  </button>
                ))}
              </section>
            ))
          : folders.map((u) => (
              <section key={u.id} className="mt-3">
                <h2 className="truncate px-2 font-mono text-xs font-semibold text-primary">
                  {p.root}/{u.id}/
                </h2>
                {u.files.map((f) => (
                  <button
                    type="button"
                    key={f}
                    aria-current={f === p.currentFile ? 'page' : undefined}
                    className={cn(
                      item,
                      'pl-4 font-mono text-[13px]',
                      f === p.currentFile && 'bg-accent text-accent-foreground',
                      isTestFile(f) && f !== p.currentFile && 'text-muted-foreground'
                    )}
                    onClick={() => p.onFile(f)}
                  >
                    <span className="min-w-0 flex-1 truncate">{f.slice(u.id.length + 1)}</span>
                    {p.dirty(f) && <span aria-label="unsaved changes">●</span>}
                  </button>
                ))}
              </section>
            ))}
      </div>
    </nav>
  );
}

import type { RunMessage } from '../runner/run';
import { cn } from '@/lib/utils';

export type OutItem = Exclude<RunMessage, { type: 'done' }> | { type: 'info'; text: string };

export function OutputPanel({ items, running }: { items: OutItem[]; running: boolean }) {
  const tests = items.filter((i): i is Extract<OutItem, { type: 'test' }> => i.type === 'test');
  const passed = tests.filter((t) => t.status === 'pass').length;
  const failed = tests.filter((t) => t.status === 'fail').length;
  return (
    <div className="flex min-h-0 flex-col border-t bg-card">
      <div className="flex gap-3.5 border-b bg-muted px-3 py-1.5 font-semibold">
        <span>Output</span>
        {running && <span className="font-normal text-muted-foreground">running…</span>}
        {tests.length > 0 && (
          <span className={failed ? 'text-destructive' : 'text-success'}>
            {passed} passed{failed ? `, ${failed} failed` : ''} / {tests.length}
          </span>
        )}
      </div>
      <div className="flex-1 overflow-auto px-3 py-2 font-mono text-[13px] leading-normal">
        {items.length === 0 && !running && (
          <div className="text-muted-foreground">
            Run a file (⌘/Ctrl+Enter) or its tests (⌘/Ctrl+Shift+Enter).
          </div>
        )}
        {items.map((it, i) => {
          if (it.type === 'console')
            return (
              <div
                key={i}
                className={cn(
                  'whitespace-pre-wrap',
                  it.level === 'error' && 'text-destructive',
                  it.level === 'warn' && 'text-amber-500'
                )}
              >
                {it.text}
              </div>
            );
          if (it.type === 'error')
            return (
              <div key={i} className="whitespace-pre-wrap text-destructive">
                {it.text}
              </div>
            );
          if (it.type === 'info')
            return (
              <div key={i} className="whitespace-pre-wrap text-muted-foreground">
                {it.text}
              </div>
            );
          const icon = it.status === 'pass' ? '✓' : it.status === 'fail' ? '✗' : '○';
          return (
            <div
              key={i}
              className={cn(
                'whitespace-pre-wrap',
                it.status === 'pass' && 'text-success',
                it.status === 'fail' && 'text-destructive',
                (it.status === 'todo' || it.status === 'skipped') && 'text-muted-foreground'
              )}
            >
              {icon} {it.name}
              {it.status === 'todo' && ' (todo)'}
              {it.ms !== undefined && (
                <span className="text-muted-foreground"> {it.ms.toFixed(1)}ms</span>
              )}
              {it.error && <div className="ml-4.5 text-destructive">{it.error}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

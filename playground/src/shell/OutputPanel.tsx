import type { CaseMessage, RunMessage } from './runner/run';
import { cn } from '@/lib/utils';

export type OutItem = Exclude<RunMessage, { type: 'done' }> | { type: 'info'; text: string };

export function summarize(items: OutItem[]) {
  const tests = items.filter((i) => i.type === 'test');
  return {
    total: tests.length,
    passed: tests.filter((t) => t.status === 'pass').length,
    failed: tests.filter((t) => t.status === 'fail').length,
  };
}

const block = 'mt-2 overflow-auto rounded px-3 py-2 font-mono text-[13px]';

function CaseView({ c }: { c: CaseMessage }) {
  const failed = c.error !== undefined && !c.expectedThrow;
  return (
    <section className="rounded-md border bg-background p-3 font-sans">
      <div className="flex items-baseline gap-2">
        <h3 className={cn('font-medium', failed && 'text-destructive')}>{c.label}</h3>
        <span className="ml-auto text-xs text-muted-foreground">{c.ms}ms</span>
      </div>
      {c.note && <p className="mt-0.5 text-sm text-muted-foreground">{c.note}</p>}
      {c.timeline.length > 0 && (
        <pre className={cn(block, 'bg-muted')}>
          {c.timeline.map((l, i) => (
            <div key={i} className={l.source === 'console' ? 'text-muted-foreground' : undefined}>
              <span className="inline-block w-14 text-muted-foreground">{l.at}ms</span>
              {l.text}
            </div>
          ))}
        </pre>
      )}
      {c.value !== undefined && <pre className={cn(block, 'bg-muted')}>{c.value}</pre>}
      {c.error !== undefined && (
        <pre
          className={cn(
            block,
            c.expectedThrow ? 'bg-muted text-amber-500' : 'bg-destructive/10 text-destructive'
          )}
        >
          {c.expectedThrow ? 'throws (expected): ' : 'threw: '}
          {c.error}
        </pre>
      )}
    </section>
  );
}

/** Run and Tests output. Same rendering on both playgrounds. */
export function OutputPanel({
  items,
  running,
  idle,
}: {
  items: OutItem[];
  running: boolean;
  /** Shown before the first run. */
  idle: string;
}) {
  const { total, passed, failed } = summarize(items);
  return (
    <div className="flex min-h-0 flex-col rounded-md border bg-card">
      <div className="flex gap-3.5 border-b bg-muted px-3 py-1.5 text-sm font-semibold">
        <span>Output</span>
        {running && <span className="font-normal text-muted-foreground">running…</span>}
        {total > 0 && (
          <span className={failed ? 'text-destructive' : 'text-success'}>
            {passed} passed{failed ? `, ${failed} failed` : ''} / {total}
          </span>
        )}
      </div>
      <div className="grid gap-2 overflow-auto px-3 py-2 font-mono text-[13px] leading-normal">
        {items.length === 0 && !running && <div className="text-muted-foreground">{idle}</div>}
        {items.map((it, i) => {
          if (it.type === 'case') return <CaseView key={i} c={it} />;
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
          if (it.type === 'error' || it.type === 'info')
            return (
              <div
                key={i}
                className={cn(
                  'whitespace-pre-wrap',
                  it.type === 'error' ? 'text-destructive' : 'text-muted-foreground'
                )}
              >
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

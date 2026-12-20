import { cn } from '@/lib/utils';
import type { UnitStatus } from './unit';

const STYLE: Record<UnitStatus, string> = {
  done: 'bg-success',
  solved: 'bg-success',
  wip: 'bg-amber-500',
};

/** Tracker status from docs/TRACKER.md: a dot in lists, a labelled pill in headers. */
export function StatusBadge({ status, label = false }: { status?: UnitStatus; label?: boolean }) {
  const text = status ?? 'untracked';
  const dot = (
    <span
      aria-hidden
      className={cn(
        'inline-block size-2 shrink-0 rounded-full',
        status ? STYLE[status] : 'border border-muted-foreground'
      )}
    />
  );
  if (!label)
    return (
      <span title={text} className="inline-flex items-center">
        {dot}
        <span className="sr-only">{text}</span>
      </span>
    );
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
      {dot}
      {text}
    </span>
  );
}

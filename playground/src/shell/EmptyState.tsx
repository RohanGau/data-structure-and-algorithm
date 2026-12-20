import type { ReactNode } from 'react';

/** The one empty, loading and error state used by every section. */
export function EmptyState({
  title,
  children,
  tone = 'muted',
}: {
  title: string;
  children?: ReactNode;
  tone?: 'muted' | 'error';
}) {
  return (
    <div
      role={tone === 'error' ? 'alert' : undefined}
      className="mx-auto my-10 max-w-md rounded-lg border border-dashed p-6 text-center text-sm"
    >
      <p className={tone === 'error' ? 'font-medium text-destructive' : 'font-medium'}>{title}</p>
      {children && <div className="mt-2 text-muted-foreground">{children}</div>}
    </div>
  );
}

export const Loading = () => <EmptyState title="Loading…" />;

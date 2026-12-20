import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type Site = 'js' | 'dsa' | 'lab';

const SITES: { id: Site; label: string; path: string }[] = [
  { id: 'js', label: 'JS', path: '/js/' },
  { id: 'dsa', label: 'DSA', path: '/dsa/' },
  { id: 'lab', label: 'Lab', path: '/lab/' },
];
// Same-origin paths on the deployed site (and stage); the dev server only serves one site.
const href = (path: string) => (import.meta.env.DEV ? `https://rohangautam.dev${path}` : path);

export function TopBar({
  site,
  title,
  onMenu,
  children,
}: {
  site: Site;
  title: string;
  onMenu(): void;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex h-12 flex-none items-center gap-3 border-b bg-card px-3">
      <Button
        variant="ghost"
        size="icon"
        className="size-8 md:hidden"
        aria-label="Toggle navigation"
        onClick={onMenu}
      >
        <Menu />
      </Button>
      <a
        href={href('/')}
        className="hidden shrink-0 text-sm text-muted-foreground hover:text-foreground sm:inline"
      >
        rohangautam.dev
      </a>
      <nav aria-label="Playgrounds" className="flex shrink-0 gap-1">
        {SITES.map((s) => (
          <a
            key={s.id}
            href={href(s.path)}
            aria-current={s.id === site ? 'page' : undefined}
            className={cn(
              'rounded-md px-2 py-1 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              s.id === site && 'bg-accent text-accent-foreground'
            )}
          >
            {s.label}
          </a>
        ))}
      </nav>
      <strong className="truncate text-sm">{title}</strong>
      <div className="ml-auto flex min-w-0 items-center gap-2">{children}</div>
    </header>
  );
}

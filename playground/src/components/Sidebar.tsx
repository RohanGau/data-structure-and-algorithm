import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface Props {
  folders: string[];
  files: string[];
  current: string;
  dirty: Set<string>;
  onSelect: (path: string) => void;
  onCreate: (folder: string, name: string, lang: 'ts' | 'js') => Promise<void>;
}

export function Sidebar({ folders, files, current, dirty, onSelect, onCreate }: Props) {
  const [open, setOpen] = useState(false);
  const [folder, setFolder] = useState('');
  const [name, setName] = useState('');
  const [lang, setLang] = useState<'ts' | 'js'>('ts');
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onCreate(folder.trim(), name.trim(), lang);
      setOpen(false);
      setName('');
      setError('');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <aside className="overflow-auto border-r bg-card p-2">
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="mb-2 w-full"
        onClick={() => setOpen(!open)}
      >
        + New problem
      </Button>
      {open && (
        <form onSubmit={submit} className="mb-2.5 grid gap-1.5">
          <Input
            list="folders"
            className="h-8"
            aria-label="Topic folder"
            placeholder="topic folder (e.g. stack)"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            required
          />
          <datalist id="folders">
            {folders.map((f) => (
              <option key={f} value={f} />
            ))}
          </datalist>
          <Input
            className="h-8"
            aria-label="Problem name"
            placeholder="name (e.g. validParens)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <select
            aria-label="Language"
            className="h-8 rounded-md border border-input bg-transparent px-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            value={lang}
            onChange={(e) => setLang(e.target.value as 'ts' | 'js')}
          >
            <option value="ts">TypeScript</option>
            <option value="js">JavaScript</option>
          </select>
          <Button type="submit" size="sm">
            Create
          </Button>
          {error && <div className="text-destructive">{error}</div>}
        </form>
      )}
      {folders.map((f) => (
        <div key={f}>
          <div
            className="mt-2.5 font-semibold text-primary"
            style={{ paddingLeft: (f.split('/').length - 1) * 12 }}
          >
            {f}/
          </div>
          {files
            .filter((p) => p.slice(0, p.lastIndexOf('/')) === f)
            .map((p) => (
              <button
                type="button"
                key={p}
                style={{ paddingLeft: (f.split('/').length - 1) * 12 + 16 }}
                className={cn(
                  'block w-full rounded-sm min-h-6 py-1 pr-2 text-left font-mono text-[13px] outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50',
                  p === current && 'bg-accent text-accent-foreground',
                  p.includes('.test.') && p !== current && 'text-muted-foreground'
                )}
                onClick={() => onSelect(p)}
              >
                {p.slice(f.length + 1)}
                {dirty.has(p) && ' ●'}
              </button>
            ))}
        </div>
      ))}
    </aside>
  );
}

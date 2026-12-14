import { useState } from 'react';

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
    <aside className="sidebar">
      <button className="new" onClick={() => setOpen(!open)}>
        + New problem
      </button>
      {open && (
        <form onSubmit={submit} className="newform">
          <input
            list="folders"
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
          <input
            placeholder="name (e.g. validParens)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <select value={lang} onChange={(e) => setLang(e.target.value as 'ts' | 'js')}>
            <option value="ts">TypeScript</option>
            <option value="js">JavaScript</option>
          </select>
          <button type="submit">Create</button>
          {error && <div className="error">{error}</div>}
        </form>
      )}
      {folders.map((f) => (
        <div key={f}>
          <div className="folder" style={{ paddingLeft: (f.split('/').length - 1) * 12 }}>
            {f}/
          </div>
          {files
            .filter((p) => p.slice(0, p.lastIndexOf('/')) === f)
            .map((p) => (
              <div
                key={p}
                style={{ marginLeft: (f.split('/').length - 1) * 12 }}
                className={`file ${p === current ? 'active' : ''} ${p.includes('.test.') ? 'testfile' : ''}`}
                onClick={() => onSelect(p)}
              >
                {p.slice(f.length + 1)}
                {dirty.has(p) && ' ●'}
              </div>
            ))}
        </div>
      ))}
    </aside>
  );
}

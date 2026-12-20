/**
 * In-memory copy of the files being edited. `saved` mirrors storage (disk in dev, the browser on
 * the static site); `current` holds unsaved edits. React reads it through useSyncExternalStore.
 */
export interface FileStore {
  read(path: string): Promise<string>;
  write(path: string, content: string): Promise<unknown>;
}

export class Workspace {
  private saved = new Map<string, string>();
  private current = new Map<string, string>();
  private pending = new Map<string, Promise<string>>();
  private listeners = new Set<() => void>();
  private version = 0;

  private store: FileStore;

  constructor(store: FileStore) {
    this.store = store;
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  };
  getVersion = () => this.version;
  private emit() {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  /** Content if already loaded, else undefined (call `load`). */
  peek(path: string): string | undefined {
    return this.current.get(path);
  }

  load(path: string): Promise<string> {
    const hit = this.current.get(path);
    if (hit !== undefined) return Promise.resolve(hit);
    let p = this.pending.get(path);
    if (!p) {
      p = this.store.read(path).then(
        (content) => {
          this.pending.delete(path);
          if (!this.current.has(path)) {
            this.saved.set(path, content);
            this.current.set(path, content);
            this.emit();
          }
          return this.current.get(path)!;
        },
        (e: unknown) => {
          this.pending.delete(path);
          throw e;
        }
      );
      this.pending.set(path, p);
    }
    return p;
  }

  edit(path: string, content: string) {
    if (this.current.get(path) === content) return;
    this.current.set(path, content);
    this.emit();
  }

  isDirty(path: string) {
    return this.current.has(path) && this.current.get(path) !== this.saved.get(path);
  }

  dirtyPaths(): string[] {
    return [...this.current.keys()].filter((p) => this.isDirty(p));
  }

  async save(path: string) {
    const value = this.current.get(path);
    if (value === undefined) return;
    await this.store.write(path, value);
    this.saved.set(path, value); // keystrokes typed during the write stay dirty
    this.emit();
  }

  /** Storage changed under us (file watcher). Unsaved edits are never clobbered. */
  diskChanged(path: string, content: string) {
    const clean = !this.isDirty(path);
    this.saved.set(path, content);
    if (clean && this.current.has(path)) this.current.set(path, content);
    this.emit();
  }

  forget(path: string) {
    this.saved.delete(path);
    this.current.delete(path);
    this.emit();
  }
}

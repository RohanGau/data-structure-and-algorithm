export interface FileList {
  folders: string[];
  files: string[];
  /** `*-visualizer.html` pages, relative to problems/. */
  visualizers: string[];
  /** Markdown notes (`*-approach.md`), relative to problems/. Read-only. */
  docs: string[];
}

export interface FileApi {
  /** `disk`: dev server writes to problems/. `browser`: deployed site keeps edits in localStorage. */
  storage: 'disk' | 'browser';
  listFiles(): Promise<FileList>;
  readFile(path: string): Promise<string>;
  writeFile(path: string, content: string): Promise<unknown>;
  createProblem(folder: string, name: string, lang: 'ts' | 'js'): Promise<{ files: string[] }>;
}

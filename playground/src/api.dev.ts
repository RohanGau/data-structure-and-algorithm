// Dev server only: talks to the /__fs middleware in playground/fsPlugin.js.
import type { FileApi, FileList } from './api.types.ts';

const json = async (r: Response) => {
  const body = await r.json();
  if (!r.ok) throw new Error(body.error ?? r.statusText);
  return body;
};
const post = (url: string, data: unknown) =>
  fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data),
  }).then(json);

export const api: FileApi = {
  storage: 'disk',
  listFiles: (): Promise<FileList> => fetch('/__fs/list').then(json),
  readFile: async (path) =>
    (await fetch(`/__fs/read?path=${encodeURIComponent(path)}`).then(json)).content,
  writeFile: (path, content) => post('/__fs/write', { path, content }),
  createProblem: (folder, name, lang) => post('/__fs/create', { folder, name, lang }),
};

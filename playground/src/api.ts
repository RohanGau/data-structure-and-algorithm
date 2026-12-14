export interface FileList {
  folders: string[];
  files: string[];
}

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

export const listFiles = (): Promise<FileList> => fetch('/__fs/list').then(json);
export const readFile = async (path: string): Promise<string> =>
  (await fetch(`/__fs/read?path=${encodeURIComponent(path)}`).then(json)).content;
export const writeFile = (path: string, content: string) => post('/__fs/write', { path, content });
export const createProblem = (
  folder: string,
  name: string,
  lang: 'ts' | 'js'
): Promise<{ files: string[] }> => post('/__fs/create', { folder, name, lang });

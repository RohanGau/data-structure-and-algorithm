// DSA adapter for the shared playground shell (docs/adr/0004). Problem files live under problems/.
import { useMemo, useState } from 'react';
import tracker from 'virtual:tracker';
import { Playground, type PlaygroundSource } from '@/shell/Playground';
import { createProblem, listFiles, readFile, storage, writeFile } from './api';
import { NewProblem } from './components/NewProblem';

export function App() {
  const [folders, setFolders] = useState<string[]>([]);
  const source = useMemo<PlaygroundSource>(
    () => ({
      storage,
      async list() {
        const l = await listFiles();
        setFolders(l.folders);
        return { files: [...l.files, ...l.docs, ...l.visualizers] };
      },
      read: readFile,
      write: writeFile,
      watch(onEvent) {
        const hot = import.meta.hot;
        if (!hot) return () => {};
        hot.on('pg:fs', onEvent);
        return () => hot.off('pg:fs', onEvent);
      },
    }),
    []
  );
  return (
    <Playground
      site="dsa"
      title="DSA Playground"
      root="problems"
      source={source}
      tracker={tracker}
      visualizerUrl={(p) => `${import.meta.env.BASE_URL}problems/${p}`}
      timeoutMs={3000}
      sidebarActions={({ reload }) => (
        <NewProblem
          folders={folders}
          onCreate={async (folder, name, lang) => {
            const { files } = await createProblem(folder, name, lang);
            await reload(files[0]);
          }}
        />
      )}
    />
  );
}

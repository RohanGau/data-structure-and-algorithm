import { useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { addModuleTypes, monaco } from './monaco';

export interface EditorActions {
  run(): void;
  tests(): void;
  save(): void;
}

interface Props {
  path: string;
  value: string;
  onChange(value: string): void;
  actions: React.RefObject<EditorActions>;
  /** Bare modules the runner provides; their source doubles as type declarations. */
  modules?: Record<string, string>;
}

const langOf = (path: string) => (path.endsWith('.ts') ? 'typescript' : 'javascript');

/** Loaded with React.lazy, so Monaco is only downloaded when the Code section first opens. */
export default function MonacoEditor({ path, value, onChange, actions, modules }: Props) {
  const changed = useRef(onChange);
  changed.current = onChange;
  useEffect(() => {
    if (modules) addModuleTypes(modules);
  }, [modules]);
  return (
    <Editor
      theme="pg-dark"
      path={`file:///${path}`}
      language={langOf(path)}
      value={value}
      onChange={(v) => changed.current(v ?? '')}
      options={{ minimap: { enabled: false }, fontSize: 14, tabSize: 2, automaticLayout: true }}
      onMount={(editor) => {
        const { KeyMod, KeyCode } = monaco;
        editor.addCommand(KeyMod.CtrlCmd | KeyCode.Enter, () => actions.current.run());
        editor.addCommand(KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.Enter, () =>
          actions.current.tests()
        );
        editor.addCommand(KeyMod.CtrlCmd | KeyCode.KeyS, () => actions.current.save());
      }}
    />
  );
}

import type { RunMessage } from '../runner/run';

export type OutItem = Exclude<RunMessage, { type: 'done' }> | { type: 'info'; text: string };

export function OutputPanel({ items, running }: { items: OutItem[]; running: boolean }) {
  const tests = items.filter((i): i is Extract<OutItem, { type: 'test' }> => i.type === 'test');
  const passed = tests.filter((t) => t.status === 'pass').length;
  const failed = tests.filter((t) => t.status === 'fail').length;
  return (
    <div className="output">
      <div className="output-head">
        <span>Output</span>
        {running && <span className="muted">running…</span>}
        {tests.length > 0 && (
          <span className={failed ? 'fail' : 'pass'}>
            {passed} passed{failed ? `, ${failed} failed` : ''} / {tests.length}
          </span>
        )}
      </div>
      <div className="output-body">
        {items.length === 0 && !running && (
          <div className="muted">Run a file (⌘/Ctrl+Enter) or its tests (⌘/Ctrl+Shift+Enter).</div>
        )}
        {items.map((it, i) => {
          if (it.type === 'console')
            return (
              <div key={i} className={`line ${it.level}`}>
                {it.text}
              </div>
            );
          if (it.type === 'error')
            return (
              <div key={i} className="line error">
                {it.text}
              </div>
            );
          if (it.type === 'info')
            return (
              <div key={i} className="line muted">
                {it.text}
              </div>
            );
          const icon = it.status === 'pass' ? '✓' : it.status === 'fail' ? '✗' : '○';
          return (
            <div key={i} className={`line test ${it.status}`}>
              {icon} {it.name}
              {it.status === 'todo' && ' (todo)'}
              {it.ms !== undefined && <span className="muted"> {it.ms.toFixed(1)}ms</span>}
              {it.error && <div className="detail">{it.error}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

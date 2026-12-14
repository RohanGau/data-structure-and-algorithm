import HARNESS from './harness.js?raw';

export type RunMessage =
  | { type: 'console'; level: 'log' | 'info' | 'warn' | 'error' | 'debug'; text: string }
  | {
      type: 'test';
      name: string;
      status: 'pass' | 'fail' | 'skipped' | 'todo';
      error?: string;
      ms?: number;
    }
  | { type: 'error'; text: string }
  | { type: 'done' };

/** Execute a bundled IIFE in a throwaway Web Worker; kill it after `timeoutMs`. */
export function runBundle(
  code: string,
  onMessage: (m: Exclude<RunMessage, { type: 'done' }>) => void,
  timeoutMs = 3000
): Promise<'done' | 'timeout'> {
  const source = `${HARNESS}\ntry {\n${code}\n} catch (e) { __dsa.fail(e); }\n__dsa.finish();`;
  const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
  const worker = new Worker(url);
  return new Promise((resolve) => {
    const finish = (r: 'done' | 'timeout') => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(r);
    };
    const timer = setTimeout(() => finish('timeout'), timeoutMs);
    worker.onmessage = (e: MessageEvent<RunMessage>) => {
      if (e.data.type === 'done') finish('done');
      else onMessage(e.data);
    };
    worker.onerror = (e) => {
      onMessage({ type: 'error', text: e.message });
      finish('done');
    };
  });
}

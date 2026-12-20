import * as esbuild from 'esbuild-wasm';
import wasmURL from 'esbuild-wasm/esbuild.wasm?url';
import { makeVirtualFsPlugin, type Vfs, type VirtualFsOptions } from './virtualFs';

let ready: Promise<void> | undefined;
const init = () => (ready ??= esbuild.initialize({ wasmURL }));

/** Bundle `entry` (and its relative imports) from the virtual file system into one IIFE string. */
export async function bundle(
  entry: string,
  files: Vfs | Record<string, string>,
  options: VirtualFsOptions = {}
): Promise<string> {
  await init();
  try {
    const result = await esbuild.build({
      entryPoints: [entry],
      bundle: true,
      write: false,
      format: 'iife',
      target: 'es2022',
      platform: 'browser',
      logLevel: 'silent',
      plugins: [makeVirtualFsPlugin(files, options)],
    });
    return result.outputFiles[0]!.text;
  } catch (e) {
    const errors = (e as esbuild.BuildFailure).errors;
    if (errors?.length) {
      throw new Error(
        errors
          .map((m) =>
            m.location
              ? `${m.location.file}:${m.location.line}:${m.location.column + 1} ${m.text}`
              : m.text
          )
          .join('\n')
      );
    }
    throw e;
  }
}

// Where the Rive web runtime (rive.js and rive.wasm) is on disk. The
// package @rive-app/canvas is a dependency the lead adds; until then
// RIVE_RUNTIME_DIR can point at a folder that holds the two files.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

export interface RiveRuntime { js: string; wasm: string }

function fromPackage(): string | null {
  try {
    const req = createRequire(import.meta.url);
    return path.dirname(req.resolve('@rive-app/canvas/package.json'));
  } catch {
    return null;
  }
}

/** The runtime files, or null when none can be found. */
export function findRiveRuntime(dir?: string): RiveRuntime | null {
  const dirs = [dir, process.env.RIVE_RUNTIME_DIR, fromPackage()];
  for (const d of dirs) {
    if (!d) continue;
    const js = path.join(d, 'rive.js');
    const wasm = path.join(d, 'rive.wasm');
    if (fs.existsSync(js) && fs.existsSync(wasm)) return { js, wasm };
  }
  return null;
}

// Frames kept on disk between runs of one render: a render that died
// goes on from them. The folder is named from everything the frames
// depend on, so a changed composition, asset or option starts afresh.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PREFIX = 'studio-resume-';
const STALE_MS = 2 * 86_400_000;

export const frameName = (n: number): string =>
  `${String(n).padStart(6, '0')}.png`;

/** A file's size and last change, or nothing if it is not there. */
function stamp(file: string): string {
  try {
    const s = fs.statSync(file);
    return `${file}:${s.size}:${s.mtimeMs}`;
  } catch { return file; }
}

/** Folders of renders that never came back are removed. */
function sweep(): void {
  for (const n of fs.readdirSync(os.tmpdir())) {
    if (!n.startsWith(PREFIX)) continue;
    const p = path.join(os.tmpdir(), n);
    try {
      if (Date.now() - fs.statSync(p).mtimeMs > STALE_MS) {
        fs.rmSync(p, { recursive: true, force: true });
      }
    } catch { /* another run removed it */ }
  }
}

/** The studio's own source files: new code draws new frames. */
export const codeFiles = (): string[] => fs.readdirSync(
  path.dirname(fileURLToPath(import.meta.url)),
  { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => path.join(e.parentPath, e.name)).sort();

/** The frame folder of one render. `parts` are its texts and options,
 * `files` the fonts and sources it reads. */
export function framesDir(parts: string[], files: string[]): string {
  sweep();
  const key = createHash('sha256')
    .update(JSON.stringify([parts, [...files, ...codeFiles()].map(stamp)]))
    .digest('hex');
  const dir = path.join(os.tmpdir(), `${PREFIX}${key.slice(0, 32)}`);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

type Stream = (frames: number[],
  take: (png: Buffer) => Promise<void>) => Promise<void>;

/** Draws the frames of 0..total-1 that are not on disk yet. A frame
 * gets its name only once it is wholly written. */
export async function captureMissing(
  dir: string, total: number, stream: Stream,
): Promise<void> {
  const missing = Array.from({ length: total }, (_, i) => i)
    .filter((i) => !fs.existsSync(path.join(dir, frameName(i))));
  if (missing.length === 0) return;
  let n = 0;
  await stream(missing, async (png) => {
    const file = path.join(dir, frameName(missing[n++] as number));
    fs.writeFileSync(`${file}.part`, png);
    fs.renameSync(`${file}.part`, file);
  });
}

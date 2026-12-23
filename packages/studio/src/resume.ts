// Frames kept on disk between runs of one render: a render that died
// goes on from them. The folder is named from everything the frames
// depend on, so a changed composition, asset or option starts afresh.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { wholePng } from '../../../tools/lib/paid-jobs.mjs';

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

/** Kept frames go when the disk has less than this free. */
const FREE_BYTES = 10e9;
const MARK = '.pid';

const freeBytes = (root: string): number => {
  const s = fs.statfsSync(root);
  return s.bavail * s.bsize;
};

/** Whether the render that marked a folder is still running. */
function inUse(dir: string): boolean {
  try {
    process.kill(Number(fs.readFileSync(path.join(dir, MARK), 'utf8')), 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === 'EPERM';
  }
}

/** The kept folders nobody is using, the oldest first. */
function idle(root: string): { p: string; at: number }[] {
  return fs.readdirSync(root).filter((n) => n.startsWith(PREFIX))
    .flatMap((n) => {
      const p = path.join(root, n);
      try {
        return inUse(p) ? [] : [{ p, at: fs.statSync(p).mtimeMs }];
      } catch { return []; /* another run removed it */ }
    }).sort((a, b) => a.at - b.at);
}

/** Removes the folders of renders that never came back: the stale
 * ones, and the oldest while the disk is short of space. */
export function sweep(root = os.tmpdir(),
  free = () => freeBytes(root)): void {
  for (const { p, at } of idle(root)) {
    if (Date.now() - at > STALE_MS || free() < FREE_BYTES) {
      fs.rmSync(p, { recursive: true, force: true });
    }
  }
}

/** A render gives its folder up: its frames may be swept. */
export const release = (dir: string): void =>
  fs.rmSync(path.join(dir, MARK), { force: true });

/** The studio's own source files: new code draws new frames. */
export const codeFiles = (): string[] => fs.readdirSync(
  path.dirname(fileURLToPath(import.meta.url)),
  { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => path.join(e.parentPath, e.name)).sort();

/** The frame folder of one render. `parts` are its texts and options,
 * `files` the fonts and sources it reads. */
export function framesDir(parts: string[], files: string[]): string {
  const key = createHash('sha256')
    .update(JSON.stringify([parts, [...files, ...codeFiles()].map(stamp)]))
    .digest('hex');
  const dir = path.join(os.tmpdir(), `${PREFIX}${key.slice(0, 32)}`);
  fs.mkdirSync(dir, { recursive: true });
  // marked first, so that the sweep leaves it
  fs.writeFileSync(path.join(dir, MARK), String(process.pid));
  sweep();
  return dir;
}

type Stream = (frames: number[],
  take: (png: Buffer) => Promise<void>) => Promise<void>;

/** Whether a kept frame can be used: there, and not cut short. */
function whole(file: string): boolean {
  if (!fs.existsSync(file)) return false;
  const b = fs.readFileSync(file);
  // empty or a few bytes, or the blank blocks a crash leaves
  if (b.length < 4 || b[0] === 0) return false;
  return b.readUInt32BE(0) !== 0x89504e47 || wholePng(b);
}

/** Draws the frames of 0..total-1 that are not on disk yet. A frame
 * gets its name only once it is wholly written. */
export async function captureMissing(
  dir: string, total: number, stream: Stream,
): Promise<void> {
  const missing = Array.from({ length: total }, (_, i) => i)
    .filter((i) => !whole(path.join(dir, frameName(i))));
  if (missing.length === 0) return;
  let n = 0;
  await stream(missing, async (png) => {
    const file = path.join(dir, frameName(missing[n++] as number));
    fs.writeFileSync(`${file}.part`, png);
    fs.renameSync(`${file}.part`, file);
  });
}

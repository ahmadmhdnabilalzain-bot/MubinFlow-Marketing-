// One frame of a composition as a lossless PNG, straight from the
// page: the same capture the film is encoded from, with no film made
// and no lossy step between the page and the file. The text is
// measured first, as a render does.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { measureComposition } from './measure';
import { prepare } from './prepare';
import { openRenderer } from './renderer';
import { readComposition } from './render';
import { format } from './validate';

/** The PNG of `frame` (clamped to the composition's own frames). */
export async function renderStill(
  compositionFile: string, frame: number, workers = 1,
): Promise<Buffer> {
  const base = path.dirname(path.resolve(compositionFile));
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-'));
  try {
    const c = readComposition(compositionFile, false,
      path.join(stage, 'sounds'));
    const pre = await prepare(c, base, stage);
    const r = await openRenderer(pre, stage, workers, {});
    try {
      const found = await measureComposition(r, c);
      if (found.length) {
        throw new Error(`text refused before render:\n${found.map(format)
          .map((l) => `  ${l}`).join('\n')}`);
      }
      const at = Math.max(0, Math.min(c.canvas.frames - 1, frame));
      let png: Buffer | undefined;
      await r.stream([at], async (b) => { png = b; });
      if (!png) throw new Error('the page gave no frame');
      return png;
    } finally { await r.close(); }
  } finally { fs.rmSync(stage, { recursive: true, force: true }); }
}

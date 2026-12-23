// The measuring pass alone, on a composition file: the words laid out
// in the page at their rest frame, held against the picture they sit
// on. Nothing is rendered; the refusals come back as lines.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { measureComposition, type MeasureOptions } from './measure';
import { prepare } from './prepare';
import { readComposition } from './render';
import { openRenderer } from './renderer';
import { format } from './validate';

/** The refusals of a composition's text (cut, outside the safe area,
 * too small, a weak ground, colliding), one line each; none when the
 * words pass. */
export async function measureFile(
  compositionFile: string, o: MeasureOptions = {},
): Promise<string[]> {
  const base = path.dirname(path.resolve(compositionFile));
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-measure-'));
  try {
    const c = readComposition(compositionFile, false,
      path.join(stage, 'sounds'));
    const pre = await prepare(c, base, stage);
    const r = await openRenderer(pre, stage, 1);
    try {
      return (await measureComposition(r, c, o)).map(format);
    } finally { await r.close(); }
  } finally { fs.rmSync(stage, { recursive: true, force: true }); }
}

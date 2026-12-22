// The model and size of a final, from its largest use (LEDGER 4zm): the
// leading model while it covers the size, else the larger one at its
// next native size. Nothing is refused: past the largest native size the
// picture is rendered there and enlarged as the last step, on record.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { craftMap } from './craft-handover.mjs';

/** `need` is { width, height } in pixels. Returns { model, size,
 * enlarge }; `enlarge` is null or the size to reach at the end. */
export function pictureFor(kind, need) {
  const row = craftMap().pictureModels[kind];
  const pixels = need ? need.width * need.height : 0;
  if (!row.coversPixels || pixels <= row.coversPixels) {
    return { model: row.model, size: '2K', enlarge: null };
  }
  const [size, most] = row.largerSizes.find(([, n]) => pixels <= n)
    ?? row.largerSizes.at(-1);
  return { model: row.larger, size,
    enlarge: pixels > most ? need : null };
}

/** The picture scaled up until it covers `need`, its shape kept. */
export function enlarge(bytes, { width, height }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'en-'));
  try {
    const src = path.join(dir, 'in.png'), out = path.join(dir, 'out.png');
    fs.writeFileSync(src, bytes);
    const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-vf',
      `scale=${width}:${height}:force_original_aspect_ratio=increase:`
      + 'flags=lanczos', '-frames:v', '1', out]);
    if (r.status !== 0) throw new Error('the picture was not enlarged');
    return fs.readFileSync(out);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

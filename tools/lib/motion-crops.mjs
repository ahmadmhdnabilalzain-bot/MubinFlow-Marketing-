// LEDGER 4ox, 4na: Claude is given no frame cut from a video. The one
// exception: where Gemini marks an Arabic caption (its time and region,
// never its letters) code cuts that region alone, one crop for each
// caption, so that Claude, not Gemini, reads the Arabic words.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const EXT = /\.(mp4|webm|mov)$/i;

/** One crop (jpeg bytes) of a caption's region at its time. */
function cropOf(src, c, size) {
  const { x, y, w, h } = c.box;
  const out = `${src}.${c.at}.jpg`;
  const px = (f, total) => Math.max(2, Math.round(f * total / 2) * 2);
  const vf = `crop=${px(w, size.w)}:${px(h, size.h)}:`
    + `${Math.round(x * size.w)}:${Math.round(y * size.h)}`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(c.at),
    '-i', src, '-frames:v', '1', '-vf', vf, out]);
  return new Uint8Array(fs.readFileSync(out));
}

/** The crops of a film's Arabic captions, as image files for a judge:
 * never more than the note lists, none when it lists none. */
export function arabicCrops(bytes, name, note) {
  const rows = note.arabicCaptions ?? [];
  if (rows.length === 0) return [];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-crops-'));
  const src = path.join(dir, `film${path.extname(name) || '.mp4'}`);
  try {
    fs.writeFileSync(src, bytes);
    const size = { w: note.measured.width, h: note.measured.height };
    return rows.map((c, i) => ({ type: 'image/jpeg',
      name: `${name} Arabic caption ${i + 1} of ${rows.length} at `
        + `${c.at.toFixed(1)} s (a crop of the caption only)`,
      bytes: cropOf(src, c, size) }));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

export const isFilmName = (name) => EXT.test(name);

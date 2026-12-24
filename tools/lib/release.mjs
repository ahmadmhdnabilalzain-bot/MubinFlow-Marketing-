// Which copy of a file may leave (LEDGER 4kv): work is a marked copy until
// it is approved AND paid for. One function decides, one makes the mark.
// Every road that sends agency work calls release(); tools/release-roads
// .test.mjs holds the list of roads.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makePreview, readMark, visibleLayer, ID_LENGTH }
  from './watermark.mjs';
import { END_709 } from './rec709.mjs';

// The checks of org/release-policy.json and the words they share.
export * from './release-policy.mjs';

/** Whether the clean original may leave. Our own site needs no mark. Any
 * fact that is not exactly true counts as not so. */
export const mayGoClean = ({ approved, paid, own } = {}) =>
  own === true || (approved === true && paid === true);

function markedFilm(bytes, id) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mark-'));
  const at = (n) => path.join(dir, n);
  try {
    fs.writeFileSync(at('in'), bytes);
    const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams',
      'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0',
      at('in')]).toString().trim().split(',').map(Number);
    fs.writeFileSync(at('layer.png'), visibleLayer(w, h, id).png);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', at('in'), '-i',
      at('layer.png'), '-filter_complex', `overlay,${END_709}`,
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart', at('out.mp4')]);
    return fs.readFileSync(at('out.mp4'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** The marked copy of a picture or a film. Null for a kind that cannot be
 * marked (a page, a zip, a model): such a file does not leave at all. */
export async function markedCopy(bytes, { type, id }) {
  const tag = String(id).slice(0, ID_LENGTH);
  if (type.startsWith('image/')) {
    // a copy that already carries this mark is not marked twice
    if (await readMark(bytes) === tag) return { bytes, type };
    return { bytes: (await makePreview(bytes, tag)).jpeg,
      type: 'image/jpeg' };
  }
  if (type.startsWith('video/')) {
    return { bytes: markedFilm(bytes, tag), type: 'video/mp4' };
  }
  return null;
}

/** The copy that goes: the original when it may, else the marked copy,
 * else null (refused). `file` is { bytes, type, id }. */
export async function release(file, facts) {
  if (mayGoClean(facts)) return { bytes: file.bytes, type: file.type };
  return markedCopy(file.bytes, file);
}

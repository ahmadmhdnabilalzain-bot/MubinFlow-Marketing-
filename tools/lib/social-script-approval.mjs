// The script a video was approved with, kept beside the piece. The owner
// reads a video's script before anything is paid for: every picture,
// voice and film of a video asks here first. Only the making of a video
// from its approved script files it (social-order-script.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { isFilm } from './social-film.mjs';
import { scriptOf } from './social-order-script.mjs';

const fileOf = (dir, id) => path.join(dir, `${id}.approved.json`);

/** Files that the words of `w`, as scripted now, were approved. */
export function fileApproval(dir, id, w) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fileOf(dir, id),
    JSON.stringify({ script: scriptOf(w).en }));
}

/** Throws for a video whose script, as it stands, was not approved. */
export function assertApproved(dir, id, w) {
  if (!isFilm(w)) return;
  let held;
  try {
    held = JSON.parse(fs.readFileSync(fileOf(dir, id), 'utf8')).script;
  } catch { held = undefined; }
  if (held !== scriptOf(w).en) throw new Error(`${id}: nothing is paid `
    + 'for a video before its script is approved on the order');
}

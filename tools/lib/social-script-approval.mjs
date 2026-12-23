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

/** Whether the words of `w`, as they stand, are the approved ones. */
export function approvedAs(dir, id, w) {
  try {
    return JSON.parse(fs.readFileSync(fileOf(dir, id), 'utf8')).script
      === scriptOf(w).en;
  } catch { return false; }
}

/** Throws for a video whose script, as it stands, was not approved; in
 * an order that reads its words first, for any piece. */
export function assertApproved(dir, id, w, wordsFirst = false) {
  if (!isFilm(w) && !wordsFirst) return;
  if (!approvedAs(dir, id, w)) throw new Error(`${id}: nothing is paid `
    + 'for a video before its script is approved on the order');
}

/** For a tool run by hand on our own order's folder `home`: throws
 * unless a person approved the piece's script on the order. Storyboard
 * frames are pictures: the words come first. */
export function assertApprovedOnOrder(home, piece) {
  let found;
  try {
    const dir = path.join(home, 'records', 'social-order');
    found = fs.readdirSync(dir).flatMap((f) => JSON.parse(fs.readFileSync(
      path.join(dir, f), 'utf8')).value?.pieces ?? [])
      .find((p) => p.id === piece);
  } catch { found = undefined; }
  const s = found?.scripting;
  if (s?.status !== 'approved' || s.by === 'silence') throw new Error(
    `${piece}: no frame is bought before its script is approved on the `
    + 'order');
}

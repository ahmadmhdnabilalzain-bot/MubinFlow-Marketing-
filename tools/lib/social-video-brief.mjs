// The video-brief of a social video, beside its piece. A video is made
// only from a brief the creative director signed, for the script the
// client approved: a changed script needs a new brief. Every paid
// picture, voice and film of a video asks here (social-order-draw.mjs,
// social-order-vet.mjs), and so does each road to a film.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { assertApproved } from './social-script-approval.mjs';
import { isFilm } from './social-film.mjs';
import { scriptOf } from './social-order-script.mjs';

/** The creative director signs; a brief handed up is signed above. */
export const SIGNS_VIDEO_BRIEF = ['creative-director', 'managing-director'];

const fileOf = (dir, id) => path.join(dir, `${id}.video-brief.json`);

/** Files the brief signed for the script `script` of piece `id`. */
export function fileSignedBrief(dir, id, script, { by, date, body }) {
  fs.mkdirSync(dir, { recursive: true });
  writeAtomic(fileOf(dir, id), JSON.stringify({ envelope: {
    artifact: 'video-brief', status: 'signed-off',
    signOff: { by, date } }, script, body }, null, 1));
}

/** Throws for a video with no signed brief of its script as it stands. */
export function assertBriefed(dir, id, w) {
  if (!isFilm(w)) return;
  let held;
  try { held = JSON.parse(fs.readFileSync(fileOf(dir, id), 'utf8')); }
  catch { held = undefined; }
  if (held?.envelope?.status !== 'signed-off'
    || !SIGNS_VIDEO_BRIEF.includes(held.envelope.signOff?.by)
    || held.script !== scriptOf(w).en) {
    throw new Error(`${id}: no video is made before its video-brief is `
      + 'signed on the order');
  }
}

/** What anything paid for a piece asks first. */
export function assertMayMake(dir, id, w) {
  assertApproved(dir, id, w);
  assertBriefed(dir, id, w);
}

/** The body of the signed brief of `id`, or undefined. */
export const signedBody = (dir, id) => (fs.existsSync(fileOf(dir, id))
  ? JSON.parse(fs.readFileSync(fileOf(dir, id), 'utf8')).body : undefined);

/** What a shot's prompt writer is given of the signed brief. Its words
 * and claims stay out: those are laid on the film, not drawn in it. */
export const filmNotes = (b) => (b ? '\n\nThe signed video brief (words '
  + 'on screen are laid later; draw none of them):\n'
  + JSON.stringify({ summary: b.summary, shotList: b.shotList,
    sound: b.sound }) : '');

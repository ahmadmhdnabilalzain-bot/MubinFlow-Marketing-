// One piece set aside for our team (LEDGER 4zd): its words still claim
// what nothing on file holds after its writer had them back. The rest of
// the order goes on; this piece is kept apart, shows nothing to the
// client, and is taken up again alone.
import fs from 'node:fs';
import path from 'node:path';
import { formOfWritten } from './social-order-form.mjs';

export class HeldPiece extends Error {
  constructor(id, w, reasons) {
    super(`${id}: the ${w.kind} for ${w.day} is held for our team: ${
      reasons.join('; ')}`);
    Object.assign(this, { id, w, reasons });
  }
}

const fileOf = (dir, id) => path.join(dir, `${id}.held.json`);

/** The names in `files` that are not on disk with something in them;
 * a piece with no file at all misses its own picture. */
export function missingFiles(dir, id, files) {
  const names = files?.length ? files : [`${id}.png`];
  return names.filter((f) => {
    try { return fs.statSync(path.join(dir, f)).size === 0; } catch {
      return true;
    }
  });
}

/** Throws for a made piece whose files are not there: held alone. */
export function assertFiles(dir, id, w, piece, why) {
  const gone = missingFiles(dir, id, piece.files);
  if (!gone.length) return piece;
  const held = new HeldPiece(id, w, [`no picture was made (${
    why ?? 'no reason given'}): ${gone.join(', ')}`]);
  held.noFile = true;
  throw held;
}

/** Files the words of a held piece and returns what the order records
 * of it: no caption, no picture, the reasons for the team. */
export function setAside(dir, { id, w, reasons, noFile }) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fileOf(dir, id), JSON.stringify({ w, reasons }));
  return { id, kind: w.kind, platform: w.platform, day: w.day, caption: {},
    form: formOfWritten(w), files: [], standIn: false, blocked: reasons,
    ...(noFile ? { noFile } : {}) };
}

export const heldWords = (dir, id) => JSON.parse(
  fs.readFileSync(fileOf(dir, id), 'utf8')).w;

export const release = (dir, id) => fs.rmSync(fileOf(dir, id),
  { force: true });

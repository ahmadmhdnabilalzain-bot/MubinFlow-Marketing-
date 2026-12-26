// How a piece is handed in, kept beside the shelf of the talk that waits
// for it: the talk's own record has a closed shape and takes no field.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { byCommand } from './hand-in.mjs';

// the print of the whole id: two ids that read alike share no note
const at = (dir, id) => path.join(dir, `hand-in-${
  String(id).replace(/[^a-z0-9.-]+/gi, '_')}-${createHash('sha256')
  .update(String(id)).digest('hex').slice(0, 8)}.txt`);

/** What a floor talk's row says where no note was left: the judging's
 * options are not known here, so it is words and no command. */
export const FLOOR_HAND_IN = 'The maker of the piece works it again, and '
  + 'whoever runs the floor gate (tools/floor-gate.mjs) judges the new '
  + 'piece with the options of the last judging.';

export function keepHandIn(dir, id, command) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(at(dir, id), command);
}

/** The words a row ends with for talk `id` filed in `dir`, or undefined. */
export function handInOf(dir, id) {
  try {
    return byCommand(fs.readFileSync(at(dir, id), 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return undefined;
    throw e;
  }
}

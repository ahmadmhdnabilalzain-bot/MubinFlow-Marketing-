// How a piece is handed in, kept beside the shelf of the talk that waits
// for it: the talk's own record has a closed shape and takes no field.
import fs from 'node:fs';
import path from 'node:path';
import { byCommand } from './hand-in.mjs';

const at = (dir, id) => path.join(dir,
  `hand-in-${String(id).replace(/[^a-z0-9.-]+/gi, '_')}.txt`);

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

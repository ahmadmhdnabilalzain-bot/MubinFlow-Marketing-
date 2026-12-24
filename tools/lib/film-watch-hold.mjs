// The owner's hold on a model watching a film (the lead's word of
// 2026-12-24: no film is watched by Google Flash before the owner's
// yes). The yes is a LEDGER.md item that quotes the owner and names
// Flash, pointed at by `filmWatch.liftedBy` in org/gen-loop.json. No
// flag or variable lifts it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loopConfig } from './gen-loop-config.mjs';
import { liftRecorded } from './judging-hold.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');

export class FilmWatchHeld extends Error {}

/** A watch of a film for study is refused while the hold stands, before
 * anything is sent. */
export function assertStudyWatch(cfg, root) {
  const why = filmWatchHeld(cfg, root);
  if (why) throw new FilmWatchHeld(why);
}

const namesFlash = (id, root) => fs.readFileSync(
  path.join(root, 'LEDGER.md'), 'utf8').split(/^(?=- \*\*)/m)
  .find((t) => t.startsWith(`- **${id}**`)).includes('Flash');

/** Why no film may be watched now, or null once the owner said yes. */
export function filmWatchHeld(cfg = loopConfig(), root = ROOT) {
  const said = liftRecorded(cfg.filmWatch, root)
    && namesFlash(cfg.filmWatch.liftedBy, root);
  return said ? null : 'no film is watched by Google Flash before the '
    + 'owner says yes, and no such yes is on record';
}

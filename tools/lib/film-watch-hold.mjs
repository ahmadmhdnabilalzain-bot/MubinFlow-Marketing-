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

const audits = (root) => path.join(root, 'org', 'film-audits.json');

const ONE_FIRST = 'one film\'s audit is shown to the owner before any '
  + 'other is paid for, and no word of theirs on it is on record (5au)';

const studied = (root) => JSON.parse(fs.readFileSync(audits(root),
  'utf8')).audits;

/** One film's audit is shown to the owner before any other is paid for
 * (LEDGER 5au). `film` is the hash of the studied film, written down
 * before it is paid: the same film may be asked again, another one only
 * once `filmWatch.firstShownBy` names the LEDGER item that quotes the
 * owner on the first. */
export function claimAudit(film, { cfg = loopConfig(), root = ROOT } = {}) {
  assertStudyWatch(cfg, root);
  const held = studied(root);
  if (held.includes(film)) return;
  if (held.length && !shown(cfg, root)) throw new FilmWatchHeld(ONE_FIRST);
  fs.writeFileSync(audits(root), `${JSON.stringify({ audits:
    [...held, film] }, null, 1)}\n`);
}

const shown = (cfg, root) => liftRecorded(
  { liftedBy: cfg.filmWatch?.firstShownBy }, root);

/** Why a client's film may not be watched now, or null. `claimed`: the
 * client films already asked for; 5au counts them beside the studied
 * ones. This reads org/ and never writes it. */
export function clientFilmHeld(claimed, cfg = loopConfig(), root = ROOT) {
  const why = filmWatchHeld(cfg, root);
  if (why) return why;
  return studied(root).length + claimed && !shown(cfg, root)
    ? ONE_FIRST : null;
}

const CLAIMS = 'film-audits.json';

/** The client films claimed on every order's folder under `jobs`. */
const claimed = (jobs) => !fs.existsSync(jobs) ? []
  : fs.readdirSync(jobs, { recursive: true })
    .filter((f) => path.basename(f) === CLAIMS
      && !f.includes('node_modules'))
    .flatMap((f) => JSON.parse(fs.readFileSync(path.join(jobs, f),
      'utf8')).audits);

/** A client's film claimed in `dir`, the order's own folder: its hash is
 * never written in the repository. `jobs`: the folder holding every
 * order, so 5au counts them all. */
export function claimClientFilm(film, dir, { jobs = dir,
  cfg = loopConfig(), root = ROOT } = {}) {
  assertStudyWatch(cfg, root);
  const all = new Set([...claimed(jobs), ...claimed(dir)]);
  if (all.has(film)) return;
  const why = clientFilmHeld(all.size, cfg, root);
  if (why) throw new FilmWatchHeld(why);
  const file = path.join(dir, CLAIMS);
  const had = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')).audits : [];
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify({ audits: [...had, film] })}\n`);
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

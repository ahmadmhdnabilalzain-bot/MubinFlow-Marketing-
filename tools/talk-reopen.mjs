// The answer to a held talk of a beat or a floor piece: a person, or the
// account manager with the person's answer, releases it with their own
// words, filed as theirs. It is then asked anew under the same limits.
//   node tools/talk-reopen.mjs <verdict file> --words "..."
//     --by <seat>    (who releases it; a floor verdict needs it)
//     [--talk <id>]  (where the file holds more than one held talk)
// A floor verdict's talk is on its shelf beside it, and its maker is asked
// at once.
import 'tsx';
import { fileURLToPath } from 'node:url';
import { reopenFloor } from './lib/floor-hold.mjs';
import { held, reopen } from './lib/talk-ruling.mjs';
import { keepJson, readKept } from './lib/talks.mjs';
import { atHome, fromList } from './lib/talk-home.mjs';
import { rowClosed } from './lib/talk-row.mjs';
import { unlifted } from './lib/talk-state.mjs';
import { superseded } from './lib/talk-superseded.mjs';

/** Releases the one held talk of `file` (or the held talk `id`); one whose
 * "stands" lifted nothing is closed instead, and its row goes. */
export function reopenHeld(file, words, id, by) {
  const rec = readKept(file, {});
  // a verdict file keeps `talks`; a shelf file is the list itself
  const talks = Array.isArray(rec) ? rec : rec.talks ?? [];
  const waiting = talks.filter((t) => (held(t) || unlifted(t))
    && (!id || t.id === id));
  if (waiting.length !== 1) {
    throw new Error(`${file}: no one held talk to reopen; held: ${
      waiting.map((t) => t.id).join(', ') || 'none'}`);
  }
  const [talk] = waiting;
  if (!unlifted(talk)) {
    talks[talks.indexOf(talk)] = reopen(talk, words, by);
    keepJson(file, rec);
    return talk.id;
  }
  const closed = superseded(talk, `the release of ${by}: ${words}`);
  talks[talks.indexOf(talk)] = closed;
  keepJson(file, rec);
  atHome(talks, { file });
  fromList(talks, closed);
  rowClosed(closed);
  return talk.id;
}

/** One held talk released, wherever its verdict file keeps it. */
export const reopenAny = ({ file, words, talk, by, clock }, seats) =>
  (readKept(file, {}).talk
    ? reopenFloor(file, words, seats, { by, clock })
    : reopenHeld(file, words, talk, by));

export function parseArgs(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (['--words', '--talk', '--by'].includes(k)) a[k.slice(2)] = argv[++i];
    else if (!k.startsWith('--') && !a.file) a.file = k;
    else throw new Error(`unknown argument ${k}`);
  }
  if (!a.file) throw new Error('name the verdict file');
  return a;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const a = parseArgs(process.argv.slice(2));
    console.log(`reopened ${await reopenAny(a)}`);
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}

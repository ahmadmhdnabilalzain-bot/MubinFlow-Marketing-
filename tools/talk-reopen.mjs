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
import { resting } from './lib/talk-held.mjs';
import { held, reopen } from './lib/talk-ruling.mjs';
import { keepJson, readKept } from './lib/talks.mjs';
import { atHome, fromList } from './lib/talk-home.mjs';
import { unlifted } from './lib/talk-state.mjs';
import { handedBack } from './lib/talk-superseded.mjs';

/** Releases the one held talk of `file` (or the held talk `id`); one whose
 * "stands" lifted nothing goes back to its maker instead. */
export function reopenHeld(file, words, id, by) {
  const rec = readKept(file, {});
  // a verdict file keeps `talks`; a shelf file is the list itself
  const talks = Array.isArray(rec) ? rec : rec.talks ?? [];
  const named = talks.filter((t) => !id || t.id === id);
  // one that waits on a seat's time is freed as a hold, where none is held
  const hard = named.filter((t) => held(t) || unlifted(t));
  const waiting = hard.length ? hard
    : named.filter((t) => t.state !== 'confirmed' && resting(t));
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
  talks[talks.indexOf(talk)] = handedBack(talk, { words, by });
  keepJson(file, rec);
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

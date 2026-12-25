// The answer to a held talk of a beat: a person, or the account manager
// with the person's answer, releases it with their own words, filed as
// theirs. The next run of the beat asks again under the same limits.
//   node tools/talk-reopen.mjs <verdict file> --words "..."
//     [--talk <id>]  (where the file holds more than one held talk)
import 'tsx';
import { fileURLToPath } from 'node:url';
import { held, reopen } from './lib/talk-ruling.mjs';
import { keepJson, readKept } from './lib/talks.mjs';

/** Releases the one held talk of `file` (or the held talk `id`). */
export function reopenHeld(file, words, id) {
  const rec = readKept(file, {});
  const waiting = (rec.talks ?? []).filter((t) => held(t)
    && (!id || t.id === id));
  if (waiting.length !== 1) {
    throw new Error(`${file}: no one held talk to reopen; held: ${
      waiting.map((t) => t.id).join(', ') || 'none'}`);
  }
  const [talk] = waiting;
  rec.talks[rec.talks.indexOf(talk)] = reopen(talk, words);
  keepJson(file, rec);
  return talk.id;
}

export function parseArgs(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--words' || k === '--talk') a[k.slice(2)] = argv[++i];
    else if (!k.startsWith('--') && !a.file) a.file = k;
    else throw new Error(`unknown argument ${k}`);
  }
  if (!a.file) throw new Error('name the verdict file');
  return a;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const a = parseArgs(process.argv.slice(2));
    console.log(`reopened ${reopenHeld(a.file, a.words, a.talk)}`);
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}

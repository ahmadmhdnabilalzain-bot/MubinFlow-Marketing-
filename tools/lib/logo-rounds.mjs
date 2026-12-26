// A logo order has an end. Its rounds are set here, the most it may call
// is written in the order's folder before the first call, and the call
// past it is refused, whatever retried it.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { fileHeldIn } from './held-file.mjs';

/** Sets of five (4rf), tries at a set's words, pictures an idea, tries
 * at a drawn name, and paid changes after the sets (4rl). */
export const ROUNDS = { sets: 2, words: 3, candidates: 3, lettering: 2,
  changes: 2 };
const FIVE = 5;
/** The writing loop at its longest: draft, review, adjust. */
const LOOP = 3;
/** Both languages, each try picked through the loop and judged. */
const NAMES = 2 * ROUNDS.lettering * (LOOP + 1);
/** One symbol: idea judge, its prompt once, a reader a candidate, names. */
const CONCEPT = 1 + LOOP + ROUNDS.candidates + NAMES;
/** One built kit: the name read back at four sizes, four seats. */
const KIT = 4 + 4;

export const MOST = {
  calls: ROUNDS.sets * (ROUNDS.words * LOOP + FIVE * CONCEPT)
    + ROUNDS.changes * (ROUNDS.words * LOOP + CONCEPT + NAMES)
    + (1 + ROUNDS.changes) * KIT,
  pictures: (ROUNDS.sets * FIVE + ROUNDS.changes) * ROUNDS.candidates };

/** The order's count so far. One that cannot be read is never taken for a
 * new order: nothing is bought, and one row asks a person to look. */
function countOf(dir, file) {
  if (!fs.existsSync(file)) {
    return { most: MOST, made: { calls: 0, pictures: 0 } };
  }
  try {
    const now = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (now?.most && now?.made) return now;
  } catch { /* told below */ }
  const why = 'the count of this logo order\'s calls cannot be read '
    + '(order-file/rounds.json): nothing is bought until it is repaired';
  fileHeldIn(dir, { order: path.basename(dir), matter: 'logo-rounds',
    seat: 'generation-specialist', why });
  throw new Error(why);
}

/** take('calls' | 'pictures') before each paid act of the order whose
 * job folder is `dir`; throws when the order has no more. */
export const roundMeter = (dir) => (kind) => {
  const file = path.join(dir, 'order-file', 'rounds.json');
  const now = countOf(dir, file);
  if (now.made[kind] >= now.most[kind]) {
    throw new Error(`this logo order's rounds are used up: ${now.made[kind]}`
      + ` ${kind} of ${now.most[kind]}`);
  }
  now.made[kind] += 1;
  // whole or not at all: a torn count would stop the order for good
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeAtomic(file, `${JSON.stringify(now)}\n`);
};

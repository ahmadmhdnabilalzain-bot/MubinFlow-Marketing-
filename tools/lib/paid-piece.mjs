// The name a piece's paid asks go under: one for the piece (order, step,
// piece, take), whatever today's words are, until the piece is filed. What
// was bought for it and not filed is collected first; new words after it
// was filed are a new piece.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';

const sha = (x) => createHash('sha256').update(String(x)).digest('hex')
  .slice(0, 16);

const read = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
};

/** { place, collecting, filed() } of the piece `slot` under `dir`, asked
 * in `words`. Written down before anything is bought. `filed()` closes it:
 * also after a refusal, so the next words ask anew. */
export function pieceAt(dir, slot, words) {
  const file = path.join(dir, 'paid-pieces', `${sha(slot)}.json`);
  const had = read(file);
  const print = sha(words);
  const n = !had ? 1 : had.n + Number(!had.open && had.words !== print);
  const fresh = !had || n !== had.n;
  const now = { n, words: fresh ? print : had.words,
    open: fresh || had.open };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeAtomic(file, JSON.stringify(now));
  return { place: `piece:${path.resolve(dir)}:${slot}:${n}`,
    collecting: now.open && now.words !== print,
    filed: () => writeAtomic(file, JSON.stringify({ ...now, open: false })) };
}

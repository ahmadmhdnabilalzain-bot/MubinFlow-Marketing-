// The name a piece's paid asks go under: one for the piece (order, step,
// piece, take), whatever today's words are, until the piece is filed. What
// was bought for it and not filed is collected first; new words after it
// was filed are a new piece.
import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { askedAt } from './paid-jobs.mjs';
import { atPiece } from './paid-place.mjs';

const sha = (x) => createHash('sha256').update(String(x)).digest('hex')
  .slice(0, 16);

const keptAs = new AsyncLocalStorage();

/** `fn` makes what its caller will keep, whole, at `file`: that file on
 * disk says the purchase made for it is finished. */
export const keeping = (file, fn) => keptAs.run(file, fn);

const read = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
};

/** { place, collecting, filed(), refused() } of the piece `slot` under
 * `dir`, asked in `words`. Written down before anything is bought. Its own
 * file on disk, the caller says `filed()`. `refused()`: what was bought is
 * never served again, the next ask is a new one in any words. `under`: the
 * name the loop asks under; an order already bought there (from before
 * pieces were named) keeps it, with `place` null, until it is filed. */
export function pieceAt(dir, slot, words, under) {
  const file = path.join(dir, 'paid-pieces', `${sha(slot)}.json`);
  const was = read(file);
  // read, not told: a death after the caller's write leaves nothing open
  const had = was && { ...was, open: was.open
    && !(was.kept && fs.existsSync(was.kept)) };
  const print = sha(words);
  const again = had && (had.refused || (!had.open && had.words !== print));
  const fresh = !had || again;
  const now = { n: !had ? 1 : had.n + Number(Boolean(again)),
    words: fresh ? print : had.words, open: fresh || had.open,
    ...(keptAs.getStore() && { kept: path.resolve(keptAs.getStore()) }),
    ...(!had && under && askedAt(under, dir) && { old: true }),
    ...(!fresh && had.old && { old: true }) };
  const put = (next) => writeAtomic(file, JSON.stringify(next));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  put(now);
  return {
    place: now.old ? null : `piece:${path.resolve(dir)}:${slot}:${now.n}`,
    collecting: now.open && now.words !== print,
    filed: () => put({ ...now, open: false }),
    refused: () => put({ ...now, open: false, refused: true }) };
}

/** `buy()` under the piece's one name, or the name it was bought under. */
export const asPiece = (at, buy) => (at?.place
  ? atPiece(at.place, buy, at.collecting) : buy());

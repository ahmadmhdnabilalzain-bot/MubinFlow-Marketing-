// The managing director's review of one version of the concept, filed by a
// hash of what it judged and what it was told of it: the same question is
// never paid for twice.
import { keptJson, keptPaid } from './needed-file.mjs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { keepJson, readKept } from './talks.mjs';

// the store gives a body's keys back in another order
const sorted = (_, v) => (v && typeof v === 'object' && !Array.isArray(v)
  ? Object.fromEntries(Object.entries(v).sort()) : v);

/** `had`: the review on file for this very document and `told`, or
 * undefined; `keep(review)` files one that gave a score. */
export function paidReview(dir, art, record, told) {
  const file = path.join(dir, `${art}-reviewed.json`);
  const key = createHash('sha256').update(JSON.stringify(
    [record.envelope.version, record.body, told], sorted)).digest('hex');
  keptJson(file, 'kept review record', { dir });
  const kept = readKept(file, {});
  const had = kept.key === key && keptPaid(kept.review.abs, 'kept review',
    { dir }) !== null ? kept.review : undefined;
  return { had, keep: (review) => {
    if (!review.unscored) keepJson(file, { key, review });
  } };
}

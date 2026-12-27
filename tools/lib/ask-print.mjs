// The one fingerprint of a paid ask: every ingredient the model is given,
// by content. A filed answer is taken up only where the fingerprint is the
// same; a road that reuses one builds it here.
import crypto from 'node:crypto';

const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

/** Keys in one order, bytes by their hash, what is not there left out. */
function plain(v) {
  if (v instanceof Uint8Array) return { bytes: sha(v) };
  if (Array.isArray(v)) return v.map(plain);
  // what cannot be read cannot be told apart from a changed one
  if (typeof v === 'function') {
    throw new Error('a function cannot be fingerprinted');
  }
  if (!v || typeof v !== 'object') return v ?? null;
  return Object.fromEntries(Object.keys(v).sort()
    .filter((k) => v[k] !== undefined).map((k) => [k, plain(v[k])]));
}

export const printOf = (...given) => sha(JSON.stringify(plain(given)));

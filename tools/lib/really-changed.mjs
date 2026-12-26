// The one rule for "the work really changed" (LEDGER 5dp): a remake that
// differs only in how it is laid out is no new work, and nobody is paid to
// read it again. Spacing, invisible joins, key order, the way a letter is
// composed and JSON written as text are all layout.
import { createHash } from 'node:crypto';

// layout that shows as nothing: soft hyphen, zero widths, joiners,
// direction marks and isolates. Only the comparison drops them.
const INVISIBLE = /[\u00AD\u061C\u200B-\u200F\u2060\u2066-\u2069\uFEFF]/g;

const inner = (text) => {
  if (!/^\s*[[{"]/.test(text)) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

const plain = (v) => {
  if (typeof v === 'string') {
    const held = inner(v);
    if (held !== undefined) return plain(held);
    return v.normalize('NFC').replace(INVISIBLE, '').replace(/\s+/g, ' ')
      .trim();
  }
  if (Array.isArray(v)) return v.map(plain);
  if (!v || typeof v !== 'object') return v;
  if (typeof v.toJSON === 'function') return plain(v.toJSON());
  return Object.fromEntries(Object.keys(v).sort()
    .map((k) => [k, plain(v[k])]));
};

/** What stands, written one way. */
export const laid = (v) => JSON.stringify(plain(v));

export const changed = (before, after) => laid(before) !== laid(after);

/** The mark a version of the work is known by. */
export const markOf = (v) => createHash('sha256').update(String(laid(v)))
  .digest('hex');

// The one rule for "the work really changed" (LEDGER 5dp): a remake that
// differs only in how it is laid out is no new work, and nobody is paid to
// read it again. Spacing, invisible joins, key order, the way a letter is
// composed and JSON written as text are all layout.
import { createHash } from 'node:crypto';

// Unicode format characters show as nothing (hyphen, joiners, direction
// marks), but for these signs, which are drawn and so count.
const DRAWN = '\\u0600-\\u0605\\u06DD\\u070F\\u0890\\u0891\\u08E2'
  + '\\u{110BD}\\u{110CD}';
const INVISIBLE = new RegExp(`(?![${DRAWN}])\\p{Cf}`, 'gu');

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

// A mark is punctuation that is no part of a number or an amount: a point
// or comma before a digit, a minus and a per cent sign all count as words.
export const MARK = /(?![%‰‱٪])\p{P}(?!\p{N})/gu;

const unmarked = (v) => {
  if (typeof v === 'string') {
    return v.replace(MARK, ' ').replace(/\s+/g, ' ').trim();
  }
  if (Array.isArray(v)) return v.map(unmarked);
  if (!v || typeof v !== 'object') return v;
  return Object.fromEntries(Object.entries(v)
    .map(([k, x]) => [k, unmarked(x)]));
};

/** 'same' (layout only), 'marks' (punctuation only) or 'changed'. */
export function howChanged(before, after) {
  if (!changed(before, after)) return 'same';
  const bare = (v) => JSON.stringify(unmarked(plain(v)));
  return bare(before) === bare(after) ? 'marks' : 'changed';
}

/** What a judge is told where only marks differ; else undefined. */
export function marksTold(before, after) {
  if (howChanged(before, after) !== 'marks') return undefined;
  const left = laid(before).match(MARK) ?? [];
  const added = (laid(after).match(MARK) ?? []).filter((m) => {
    const i = left.indexOf(m);
    if (i < 0) return true;
    left.splice(i, 1);
    return false;
  });
  const said = [['removed', left], ['added', added]]
    .filter(([, marks]) => marks.length)
    .map(([how, marks]) => `${how} "${marks.join(' ')}"`);
  return `only these marks changed: ${said.join(', ') || 'their order'}`;
}

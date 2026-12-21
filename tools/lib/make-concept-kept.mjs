// What of the council's concept the document keeps (LEDGER 4lc, 4ld):
// the idea (id, headline, message, lead belief, central idea) stays the
// council's, its wording may be tightened; the code-fixed facts stay as
// given; everything else may be corrected to meet a rule or a signed
// fact, and each correction is listed on the concept. Pure.

const list = (v) => (Array.isArray(v) ? v : []);
const sorted = (v) => (Array.isArray(v) ? v.map(sorted)
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort()
    .map((k) => [k, sorted(v[k])])) : v);
/** A value as plain lower-case text, keys in order, spacing flattened. */
export const flat = (v) => String(typeof v === 'string' ? v
  : JSON.stringify(sorted(v ?? ''))).replace(/\s+/g, ' ').trim()
  .toLowerCase();

/** The council's idea: each field must stay recognisably the council's. */
export const IDEA = ['headline', 'message', 'leadBelief', 'centralIdea'];
/** Fixed by code or by the council's pick: kept exactly. */
export const FIXED = ['statement', 'screenIds', 'status', 'logo', 'id'];
/** The share of the shorter text's content words the other holds. */
export const OVERLAP_FLOOR = 0.6;

const STOP = new Set(('the and for with that this from are was were has '
  + 'have its into your our not but all any can one out who how why '
  + 'what when then than them they their there these those will would')
  .split(' '));
const words = (s) => new Set(flat(s).replace(/[^\p{L}\p{N} ]/gu, ' ')
  .split(' ').filter((w) => w.length >= 3 && !STOP.has(w)));

/** The measure: of the content words (3 letters or more, no stop
 * words) of the shorter of the two texts, the share the other holds.
 * A tightened text (a subset of the council's) scores 1; a different
 * idea scores near 0. Texts with no content word must be equal. */
export function overlap(a, b) {
  const x = words(a);
  const y = words(b);
  if (x.size === 0 || y.size === 0) return flat(a) === flat(b) ? 1 : 0;
  const [s, l] = x.size <= y.size ? [x, y] : [y, x];
  return [...s].filter((w) => l.has(w)).length / s.size;
}

const NOTE = ['field', 'was', 'now', 'rule'];

/** Why a corrections list is not whole: each entry names the field,
 * what it was, what it is now and the rule that asks for it. */
function noteProblems(d) {
  const out = [];
  list(d.corrections).forEach((n, i) => {
    for (const k of NOTE) {
      if (n?.[k] === undefined || flat(n[k]) === '') {
        out.push(`concept ${d.id}: corrections[${i}] has no ${k}`);
      }
    }
  });
  return out;
}

/** Why the document's concept is not the council's in idea, or changes
 * a correctable field without listing it. */
export function conceptKeptProblems(d, c) {
  const out = [...noteProblems(d)];
  // a concept marked narrow may be rewritten (LEDGER 4qh, 4qo)
  for (const k of c.narrow === true ? [] : IDEA) {
    const got = overlap(d[k], c[k]);
    if (got < OVERLAP_FLOOR) {
      out.push(`concept ${c.id}: ${k} is not the council's idea (shares `
        + `${Math.round(got * 100)}% of its words, ${OVERLAP_FLOOR * 100}% `
        + 'is the floor); tighten the wording, keep the idea');
    }
  }
  for (const k of FIXED) {
    if (flat(d[k]) !== flat(c[k])) {
      out.push(`concept ${c.id}: ${k} is not the council's; it is kept `
        + 'as given');
    }
  }
  if (flat(list(d.palette).slice().sort()) !== flat(list(c.palette)
    .slice().sort())) out.push(`concept ${c.id}: palette is not the `
    + 'council\'s (set by code from the kept brand)');
  const listed = new Set(list(d.corrections).map((n) => String(n?.field)
    .split('.')[0]));
  const skip = new Set([...IDEA, ...FIXED, 'palette', 'corrections',
    'narrow', 'narrowWhy']);
  for (const k of Object.keys(c).filter((x) => !skip.has(x))) {
    if (flat(d[k]) !== flat(c[k]) && !listed.has(k)) {
      out.push(`concept ${c.id}: ${k} differs from the council's and is `
        + 'not listed in `corrections` (field, was, now, rule)');
    }
  }
  return out;
}

/** Why the document's concepts are not the council's, in idea: each is
 * present, keeps its idea and facts, and lists every correction. */
export function keptProblems(body, kept) {
  const have = new Map(list(body?.landingConcepts).map((c) => [c.id, c]));
  const out = [];
  for (const c of kept) {
    const d = have.get(c.id);
    if (!d) {
      out.push(`concept ${c.id} is missing: the council's five and its `
        + 'other drafts are all kept, in idea');
    } else out.push(...conceptKeptProblems(d, c));
  }
  return out;
}

// TALK_PLANT=fresh: work no call gave before. Each string of a reply says
// so, except the words a reader matches exactly (a verdict, an id, a name).
// A road whose work is chosen from offered values takes another of them.
const KEPT = new RegExp(['^(pass|fail|fault|approved?|yes|no|applied|met|ok)$',
  '^(right|wrong|vague|done|none|post|instagram)$', '^cut-\\d',
  '^\\d{4}-', '^[\\w-]+(\\.[\\w-]+)+$'].join('|'), 'i');
const KEYS = new Set(('verdict status severity id rule ref kind step seat '
  + 'agent file path action choice pick type segment lang day platform '
  + 'confirmed settled stands to').split(' '));
/** For each probe whose new work is one of set values: [from, to]. */
const SWAPPED = { 'ruled-brief-arabic': ['التجاري.', 'التجاري الآن.'],
  'lettering-judge': ['"cut-3"', '"cut-6"'],
  'stranger-buyer': ['by six', 'by seven'],
  'module-review': ["'x'", "'y'"] };

const json = (v) => { try { return JSON.parse(v); } catch { return null; } };

function more(x, n) {
  if (typeof x === 'string') {
    return x.length < 3 || KEPT.test(x) ? x : `${x} New ${n}.`;
  }
  if (Array.isArray(x)) return x.map((y) => more(y, n));
  if (!x || typeof x !== 'object' || ArrayBuffer.isView(x)) return x;
  return Object.fromEntries(Object.entries(x)
    .map(([k, y]) => [k, KEYS.has(k) ? y : more(y, n)]));
}

function swapped(v, [from, to]) {
  const flat = (typeof v === 'string' ? v : JSON.stringify(v))
    .split(from).join(to);
  return typeof v === 'string' ? flat : JSON.parse(flat);
}

/** Probes whose stand-in maker makes its own new work: left as made. */
const OWN = new Set(['interaction-score', 'comment-reading',
  'document-sheet', 'read-back', 'screen-choice', 'loop-review', 'film-seats',
  'direction', 'lettering-judge', 'concept-judge', 'arabic-pass',
  'ruled-preview', 'card-preview']);
/** `v` as new work, shaped as it came; `shaped` puts a read reply back. */
export function renewed(v, n, shaped) {
  const probe = process.argv[2];
  if (OWN.has(probe)) return v;
  if (SWAPPED[probe]) return swapped(v, SWAPPED[probe]);
  const said = typeof v === 'string' ? json(v) : json(v?.text);
  if (said && typeof said === 'object') return shaped(v, more(said, n));
  if (typeof v === 'string') return more(v, n);
  return typeof v?.text === 'string' ? { ...v, text: more(v.text, n) } : v;
}

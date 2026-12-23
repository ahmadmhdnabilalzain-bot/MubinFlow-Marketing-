// The words of a video that a viewer meets (LEDGER 4xa, 4zd): the same
// reading serves the script the client approves and the check of what it
// claims.

const LOOK = new Set(['lang', 'build', 'family', 'component', 'source',
  'sources', 'plate', 'style', 'colour', 'color', 'align', 'ease', 'mode',
  'anchor', 'position', 'direction', 'shape', 'fit', 'grade', 'side']);
// the keys whose figure is drawn, and so is a word of the script
const FIGURE = new Set(['to', 'from', 'values', 'figure', 'value']);

/** Every word a motion ask draws or speaks, in order. A key not known
 * to be a look is shown: an extra line costs less than a hidden one. */
export function motionWords(v, key = '', skip = new Set()) {
  if (skip.has(key)) return [];
  if (typeof v === 'string') return LOOK.has(key) || !v.trim()
    ? [] : [v.replace(/\s+/g, ' ').trim()];
  if (typeof v === 'number') return FIGURE.has(key) ? [String(v)] : [];
  if (!v || typeof v !== 'object') return [];
  if (Array.isArray(v)) return v.flatMap((x) => motionWords(x, key, skip));
  return Object.entries(v).flatMap(([k, x]) => motionWords(x, k, skip));
}

// an id or a file is no word; a count that starts at nothing claims none
const NAMES = new Set(['id', 'file', 'rows']);

/** The words of a piece's motion that may claim something. */
export function motionClaimWords(m) {
  if (!m) return [];
  const { family: _f, component: _c, ...rest } = m;
  return motionWords(rest, '', NAMES).filter((x) => x !== '0');
}

/** A film's shots, or the beats of one written as a `script`. */
export const takes = (film) => film.shots ?? (film.script ?? []).map((b) =>
  typeof b === 'string' ? { scene: b } : b);

/** What a generated film says and writes on screen. */
export const filmWords = (film) => (film ? [...(film.shots ?? [])
  .flatMap((s) => [s.line, s.text]), ...(film.script ?? [])
  .flatMap((b) => (typeof b === 'string' ? [b] : [b.line, b.text]))]
  .filter((x) => typeof x === 'string') : []);

/** What an ad script says and writes on screen; its ids, timings and
 * notes of the pictures are not words of the piece. */
export const scriptWords = (s) => (s ? [s.onScreen, s.cta?.say,
  ...[...s.lead ?? [], ...s.body ?? []].map((l) => l?.say),
  ...Object.values(s.hooks ?? {}).flatMap((h) => [h?.say, h?.onScreen])]
  .filter((x) => typeof x === 'string') : []);

/** The keys under which an ad script and a film hold those words. */
export const SPOKEN = ['say', 'onScreen', 'line', 'text', 'script'];

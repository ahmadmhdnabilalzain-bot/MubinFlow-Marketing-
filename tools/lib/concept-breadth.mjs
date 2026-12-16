// The distinctness gates of the five approved concepts (LEDGER 4ku, 4lj,
// 4ll): they differ as whole designs, not only in wording. Compared:
// headline, message, lead belief, hero treatment (by words, so a
// reworded twin is caught), layout and section order with the palette,
// the screens shown, and the strategy statements carried. Gates only:
// code never holds what an agent writes (LEDGER 4le).
const list = (v) => (Array.isArray(v) ? v : []);
export const norm = (v) => String(v ?? '').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const words = (v) => new Set(norm(v).split(' ').filter((w) => w.length > 2));

export const SCREEN_MAX = 2;
export const STATEMENTS_MIN = 3;
export const SIMILAR = 0.8;

/** Overlap of two word sets, 0 to 1 (1 = the same words). */
export function overlap(a, b) {
  const x = a instanceof Set ? a : words(a);
  const y = b instanceof Set ? b : words(b);
  if (x.size === 0 || y.size === 0) return 0;
  let both = 0;
  for (const w of x) if (y.has(w)) both += 1;
  return both / (x.size + y.size - both);
}

const pairs = (items) => items.flatMap((a, i) => items.slice(i + 1)
  .map((b) => [a, b]));

/** A field that must differ: no two share it, or say it in other words. */
function fieldProblems(approved, k, label) {
  const out = [];
  for (const c of approved) {
    if (norm(c[k]) === '') out.push(`concept ${c.id}: no ${k}`);
  }
  for (const [a, b] of pairs(approved)) {
    if (norm(a[k]) === '' || norm(b[k]) === '') continue;
    const same = norm(a[k]) === norm(b[k]);
    if (same || overlap(a[k], b[k]) >= SIMILAR) {
      out.push(`concepts ${a.id}, ${b.id}: share the ${label} `
        + `"${norm(a[k])}"${same ? '' : ' (nearly the same words)'}; five `
        + 'concepts say five different things');
    }
  }
  return out;
}

const seq = (c) => list(c.layout).map(norm);
const pal = (c) => new Set(list(c.palette).map((h) => String(h)
  .toUpperCase()));

/** Two concepts that share the layout and section order and the same
 * palette are one design twice (LEDGER 4lj); so are near twins. */
export function designProblems(approved) {
  const out = [];
  for (const c of approved) {
    if (seq(c).length < 3) out.push(`concept ${c.id}: no layout order`);
    if (pal(c).size < 2) out.push(`concept ${c.id}: no palette`);
  }
  for (const [a, b] of pairs(approved)) {
    const sameLayout = seq(a).join('>') === seq(b).join('>')
      || overlap(new Set(seq(a)), new Set(seq(b))) >= SIMILAR;
    const samePalette = overlap(pal(a), pal(b)) >= SIMILAR;
    if (sameLayout && samePalette) {
      out.push(`concepts ${a.id}, ${b.id}: share the layout and section `
        + 'order and the palette; they must differ as whole designs');
    }
  }
  return out;
}

/** The ids of the concepts that carry each screen. */
function screenUse(approved) {
  const by = new Map();
  for (const c of approved) {
    for (const v of new Set(list(c.screenIds).map(norm).filter(Boolean))) {
      by.set(v, [...(by.get(v) ?? []), c.id]);
    }
  }
  return by;
}

/** Why the five say the same thing, or look the same; [] otherwise.
 * Messages, headlines, lead beliefs, hero treatments, designs, screens
 * (at most two concepts each) and at least three statements. */
export function breadthProblems(approved) {
  const out = [...fieldProblems(approved, 'headline', 'headline'),
    ...fieldProblems(approved, 'message', 'message'),
    ...fieldProblems(approved, 'leadBelief', 'lead belief'),
    ...fieldProblems(approved, 'heroTreatment', 'hero treatment'),
    ...designProblems(approved)];
  for (const [v, ids] of screenUse(approved)) {
    if (ids.length > SCREEN_MAX) {
      out.push(`concepts ${ids.join(', ')}: share the screen "${v}"; no `
        + `screen is in more than ${SCREEN_MAX}`);
    }
  }
  const said = new Set(approved.map((c) => String(c.statement ?? '')
    .trim()).filter(Boolean));
  if (said.size < STATEMENTS_MIN) {
    out.push(`concepts: the five carry ${said.size} strategy statements, `
      + `at least ${STATEMENTS_MIN}`);
  }
  return out;
}

/** The pieces of a concept that make it a whole page design (LEDGER 4lj):
 * each is required before the concept is approved. */
export const DESIGN_FIELDS = ['lookAndFeel', 'layout', 'type', 'palette',
  'heroTreatment', 'suite', 'productAndWork', 'motion', 'pagePicture'];

/** Why a concept is not yet a whole design; [] when it is. */
export function wholeDesignProblems(c) {
  const out = [];
  for (const k of ['centralIdea', 'headline', 'message', 'leadBelief',
    ...DESIGN_FIELDS]) {
    const v = c[k];
    const empty = v === undefined || v === null || norm(typeof v === 'object'
      ? JSON.stringify(v) : v) === '' || (Array.isArray(v) && !v.length);
    if (empty) out.push(`concept ${c.id}: no ${k}; a concept is a whole `
      + 'page design');
  }
  if (c.pagePicture && c.pagePicture.target !== 'full landing page') {
    out.push(`concept ${c.id}: its picture is the full landing page, `
      + `not "${c.pagePicture.target}"`);
  }
  return out;
}

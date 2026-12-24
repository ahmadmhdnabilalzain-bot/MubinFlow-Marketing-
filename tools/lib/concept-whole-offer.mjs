// The whole-offer rule (LEDGER 4xr): a concept of a home or company
// page presents every product the brief lists. A statement is the angle
// of a concept, never its scope. Four code checks on one concept:
// its headline or idea names one product only; it rests on one product's
// features; a feature of one product is claimed for the family; the
// notes and proof of the hero come from one product without naming it;
// the first screen leaves coming-soon products unaccounted for.
// `suite`: { live, next, coming } names; `features`: product name to
// the patterns (strings) that only that product's brief section holds.
const list = (v) => (Array.isArray(v) ? v : []);
const short = (p) => String(p).replace(/^.*? - /, '').trim();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six',
  'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** The family words, with the order's own product count (never a fixed
 * one: the suite record decides how many products there are). */
const familyOf = (n) => new RegExp('\\b(?:every|each|all)\\b[^.]{0,40}\\b('
  + 'sector' + 's?|products?|systems?)\\b|all-in-one|\\bfamily\\b|'
  + `\\b(?:${n}${WORDS[n] ? `|${WORDS[n]}` : ''})\\b|\\bsuite\\b`, 'i');
const CLAIM = /\b(?:all|every|each|the whole family)\b/i;

/** The products the page must carry. */
export const productsOf = (suite) => [...new Set([...list(suite?.live),
  ...list(suite?.next), ...list(suite?.coming)])];

const named = (text, products) => products.filter((p) => new RegExp(
  `\\b${esc(short(p))}\\b`, 'i').test(text));

const sentences = (t) => String(t).split(/(?<=[.;!?])\s+|\n+/)
  .map((s) => s.trim()).filter(Boolean);

const asText = (v) => (typeof v === 'string' ? v : list(v).map(asText)
  .join('\n') + (v && typeof v === 'object' && !Array.isArray(v)
  ? Object.values(v).map(asText).join('\n') : ''));

function hits(text, pats) {
  return pats.filter((p) => new RegExp(p, 'i').test(text)).length;
}

/** The faults of one concept against the whole-offer rule; [] when it
 * stands or when the brief lists fewer than two products. */
export function wholeOfferFaults(c, suite, features = {}) {
  const products = productsOf(suite);
  if (products.length < 2) return [];
  const at = `concept ${c.id}`;
  const out = [];
  const head = [c.headline, c.centralIdea, c.message].join('\n');
  const story = [c.heroTreatment, c.shows, c.productAndWork, c.layout,
    c.pagePicture?.prompt, c.leadBelief, c.message].map(asText).join('\n');
  const names = named(head, products);
  if (names.length === 1 && !familyOf(products.length).test(head)) {
    out.push(`${at}: the headline and idea name only one product (${
      names[0]}) and speak for no family; a statement is the angle of a `
      + 'concept, never its scope (4xr)');
  }
  const idea = named(c.centralIdea ?? '', products);
  if (idea.length === 1 && hits(c.centralIdea, features[idea[0]] ?? []) > 0
    && !named(head, products.filter((p) => p !== idea[0])).length) {
    out.push(`${at}: the idea rests on one product's feature (${idea[0]}) `
      + 'and shows it as the whole company (4xr)');
  }
  const feat = Object.entries(features).map(([p, pats]) => [p,
    hits(story, pats)]);
  const top = feat.filter(([, n]) => n >= 3);
  const rest = feat.filter(([, n]) => n > 0).length;
  if (top.length === 1 && rest === 1) {
    out.push(`${at}: the concept rests on one product's features (${
      top[0][0]}); it must present the whole offer (4xr)`);
  }
  for (const s of sentences(`${head}\n${story}`)) {
    // a sentence with features of two products speaks of the family
    if (Object.values(features).filter((p) => hits(s, p) > 0).length > 1
      || new RegExp(`\\beach work in\\b|\\bsector by sector\\b`, 'i')
        .test(s)) continue;
    for (const [p, pats] of Object.entries(features)) {
      if (hits(s, pats) === 0) continue;
      if (CLAIM.test(s) && named(s, [p]).length === 0) {
        out.push(`${at}: a feature of ${p} is claimed for the family: "${
          s.slice(0, 120)}"; say it of ${short(p)} by name (4xr)`);
      }
    }
  }
  const notes = [c.shows, c.heroTreatment, c.productAndWork].map(asText)
    .join('\n');
  for (const s of sentences(notes)) {
    for (const [p, pats] of Object.entries(features)) {
      if (hits(s, pats) > 0 && named(s, products).length === 0
        && !CLAIM.test(s)) {
        out.push(`${at}: a note rests on one product's feature (${p}) `
          + `without naming it: "${s.slice(0, 120)}" (4xr)`);
      }
    }
  }
  out.push(...comingFaults(c, suite, at));
  return [...new Set(out)];
}

/** The first screen accounts for every coming product: all named, or
 * the named ones and a "+N coming soon" for the rest. */
function comingFaults(c, suite, at) {
  const coming = list(suite?.coming);
  if (coming.length === 0) return [];
  const first = [c.heroTreatment, c.shows, c.layout, c.pagePicture?.prompt]
    .map(asText).join('\n');
  const left = coming.filter((p) => named(first, [p]).length === 0);
  if (left.length === 0) return [];
  const plus = /\+\s*(\d+)\s+coming soon/i.exec(first);
  if (plus && Number(plus[1]) >= left.length) return [];
  return [`${at}: the first screen leaves ${left.length} coming-soon `
    + `product(s) unaccounted for; name all ${coming.length} or show `
    + `"+${left.length} coming soon" (4xr)`];
}

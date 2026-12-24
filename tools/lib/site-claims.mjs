// The claims list: every sentence of a product page that states a
// feature has a row naming its source, and a promise of a result that
// no source holds is refused. Pure.
import { today } from './site-doc-frame.mjs';
import { LEGAL, slugOf } from './site-facts.mjs';
import { lineOf } from './site-filed.mjs';
import { productOf } from './site-product-page.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const RESULT = /\b(results?|faster|boost\w*|increas\w*|grow\w*)\b/gi;
const sentences = (t) => String(t).split(/(?<=[.!?])\s+|\n/)
  .map((s) => s.trim()).filter((s) => s && !s.startsWith('#'));

/** What the filed sources say, for a result word to rest on. */
const sourceText = (f) => JSON.stringify([f.offerWords, f.offer,
  list(f.products).map((p) => [p.about, lineOf(f, p.name)?.en])])
  .toLowerCase();

export const resultFaults = (f, english) => [...new Set(String(english)
  .match(RESULT) ?? [])].filter((w) => !sourceText(f)
  .includes(w.toLowerCase())).map((w) => ({ field: 'english',
  fault: `promises "${w}", which no filed source states` }));

/** The source of a sentence, or null when it states no feature. */
function sourceOf(f, product, sentence) {
  if (lineOf(f, product.name)?.en.includes(sentence)) {
    return 'The client\'s filed product line';
  }
  const listed = list(f.features?.[product.name])
    .some((x) => new RegExp(x, 'i').test(sentence));
  return listed ? `The features filed for ${product.name}` : null;
}

/** On any other page: what the filed footer or the product record states. */
function plainSource(f, sentence) {
  const foot = list(f.footer?.lines).find((l) => l.startsWith('©'));
  const owner = foot?.replace(/^©\s*\d{4}\s+/, '');
  if (owner && sentence.includes(owner)) return 'The client\'s filed footer';
  const named = list(f.products).find((p) => sentence.includes(p.name));
  return named ? `The signed record of live products: ${named.name}` : null;
}

const row = (id, claim, evidence) => ({ id, claim,
  type: 'fact', evidence, checked: today(), confidence: 'confirmed',
  status: 'supported', approver: 'client' });

/** The body with a row for each claim a filed source states, cited by
 * its page. The concept's own claim, c1, stays as it was. */
export function withClaims(f, body) {
  const rows = list(body.claimsList).filter((c) => c.id === 'c1');
  let last = 1;
  const pages = body.pages.map((page) => {
    const name = list(f.pages).find((n) => slugOf(n) === page.path);
    const product = productOf(f, name);
    // the filed sources are English: they cite an English page only
    if (LEGAL.test(page.heading) || !page.text.en) return page;
    const found = sentences(page.text.en.body.split(/^-{3,}$/m)[0])
      .map((s) =>
      [s, product ? sourceOf(f, product, s) : plainSource(f, s)])
      .filter(([, source]) => source);
    const ids = found.map(([s, source]) => {
      last += 1;
      const id = `c${last}`;
      rows.push(row(id, s, source));
      return id;
    });
    const kept = page.evidence.filter((x) => x === 'c1');
    return { ...page, evidence: [...kept, ...ids] };
  });
  return { ...body, pages, claimsList: rows };
}

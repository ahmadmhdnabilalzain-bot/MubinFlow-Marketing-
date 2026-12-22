// A returned page that breaks a rule the code holds is revised too,
// whether or not a reviewer named it: each fault is one more point.
import { LEGAL, slugOf } from './site-facts.mjs';
import { productFaults } from './site-product-page.mjs';
import { resultFaults } from './site-claims.mjs';
import { H1_WORDS } from './site-copy-page.mjs';

const wordsIn = (t) => String(t ?? '').trim().split(/\s+/).length;

const faultsOf = (f, name, row) => [
  ...productFaults(f, name, row.english), ...resultFaults(f, row.english),
  ...(row.path !== '/' && wordsIn(row.heading) > H1_WORDS
    ? [{ fault: `the H1 is over ${H1_WORDS} words` }] : [])];

/** `of` (part -> points) with the code's own points added. */
export function withRulePoints(f, body, of) {
  const out = new Map(of);
  for (const name of f.pages.filter((p) => !LEGAL.test(p))) {
    const row = body.pages.find((p) => p.path === slugOf(name));
    const points = (row ? faultsOf(f, name, row) : []).map((x, i) =>
      ({ id: `rule-${i + 1}`, text: `The page ${x.fault}.` }));
    if (points.length) {
      out.set(row.path, [...(out.get(row.path) ?? []), ...points]);
    }
  }
  return out;
}

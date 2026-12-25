// A returned page that breaks a rule the code holds is revised too,
// whether or not a reviewer named it: each fault is one more point.
import { LEGAL, slugOf } from './site-facts.mjs';
import { productFaults } from './site-product-page.mjs';
import { resultFaults } from './site-claims.mjs';

const faultsOf = (f, name, row) => [
  ...productFaults(f, name, row.text.en.body),
  ...resultFaults(f, row.text.en.body)];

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

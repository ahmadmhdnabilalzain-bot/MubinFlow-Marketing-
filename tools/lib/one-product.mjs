// Each product has its own social set (LEDGER 4yy): a piece that names
// two of our products is refused in words, so its writer can put it right. A
// client's own piece names none of them and always passes.
import fs from 'node:fs';
import { OwnerTermsRefusal } from './owner-terms-gate.mjs';

const LIST = JSON.parse(fs.readFileSync(
  new URL('../../org/product-names.json', import.meta.url), 'utf8'));
const FULL = LIST.products.map((p) => `${LIST.brand}${LIST.separator}${p}`);
export const TERM =
  'each product has its own set: say nothing of the other one';

/** Every product of ours that `value` names, in any of its texts. */
export function productsIn(value) {
  const text = JSON.stringify(value ?? '');
  return FULL.filter((name) => text.includes(name));
}

/** The piece as it is, or a refusal that names both products. */
export function oneProductOnly(w) {
  const named = productsIn(w);
  if (named.length > 1) throw new OwnerTermsRefusal('post-copy',
    [{ id: '4yy', term: TERM, line: named.join(' and ') }]);
  return w;
}

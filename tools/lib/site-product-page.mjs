// Which pages are a product's, and the rules such a page is held to:
// it names what the product covers in the client's filed line, never
// "everything", and carries the approval line once. Pure.
import { lineOf } from './site-filed.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

/** The product a page is about; undefined for any other page. */
export const productOf = (f, name) => list(f.products)
  .find((p) => [p.name, p.short].includes(name));

const sentences = (t) => String(t).split(/(?<=[.!?])\s+|\n/);

export function productFaults(f, name, english) {
  const product = productOf(f, name);
  if (!product) return [];
  const filed = lineOf(f, product.name)?.en;
  const approvals = sentences(english)
    .filter((s) => /\bapprov\w+/i.test(s)).length;
  return [
    ...(/\beverything\b/i.test(english)
      ? ['says "everything": name what the product covers'] : []),
    ...(filed && !english.includes(filed)
      ? [`leaves out the filed line, word for word: "${filed}"`] : []),
    ...(approvals > 1 ? ['says the approval line more than once'] : []),
  ].map((fault) => ({ field: 'english', fault }));
}

/** What the writer of a product page is told beside the page rules. */
function filedTask(f, name) {
  const product = productOf(f, name);
  const filed = product && lineOf(f, product.name)?.en;
  if (!filed) return '';
  return ` Say what it covers with this filed sentence, word for word: `
    + `"${filed}" Never write "everything". ${/\bapprov/i.test(filed)
      ? 'That sentence already gives the approval line: write no other '
        + 'sentence with "approve".' : 'Say the approval line once only.'}`;
}

/** What a stranger must learn from a product's own page. */
const WHOLE_PAGE = ' The page tells a stranger what it is, who it is for, '
  + 'the work it replaces, what it does part by part as its real screens '
  + 'show it, how one starts, and one action. No price, no status mark, no '
  + 'invented figure.';

export function productTask(f, name) {
  // a page carries the short name; `live` lists the full one
  const own = list(f.live).includes(productOf(f, name)?.name)
    ? WHOLE_PAGE : '';
  return `${filedTask(f, name)}${own}`;
}

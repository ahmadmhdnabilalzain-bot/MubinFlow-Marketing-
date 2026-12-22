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
export function productTask(f, name) {
  const product = productOf(f, name);
  const filed = product && lineOf(f, product.name)?.en;
  if (!filed) return '';
  return ` Say what it covers with this filed sentence, word for word: `
    + `"${filed}" Never write "everything". ${/\bapprov/i.test(filed)
      ? 'That sentence already gives the approval line: write no other '
        + 'sentence with "approve".' : 'Say the approval line once only.'}${
      (filed.match(/\bAI\b/g)?.length ?? 0) > 1 ? ' In `arabic`, name AI '
        + 'once at most; say a second mention by its meaning.' : ''}`;
}

// Which pages are a product's, and the rules such a page is held to:
// it names what the product covers in the client's filed line, never
// "everything", and carries the approval line once. Pure.
import { settled } from './meaning-reader.mjs';
import { lineOf } from './site-filed.mjs';
import { tableFaults } from './copy-table.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

/** The product a page is about; undefined for any other page. */
export const productOf = (f, name) => list(f.products)
  .find((p) => [p.name, p.short].includes(name));

const sentences = (t) => String(t).split(/(?<=[.!?])\s+|\n/);

/** Parts of this product that exist only as example pages. */
const unbuiltOf = (f, product) => list(f.unbuilt?.[product?.name]);

/** A product's own sourced facts: { say: [{ fact, file }], never }. */
const ownOf = (f, product) => f.productFacts?.[product?.name];

/** Those of `words` the text writes, as whole words. */
const written = (words, text) => words
  .filter((w) => new RegExp(`\\b${w}s?\\b`, 'i').test(text));

/** The facts one page is given and keyed on: the parts that belong to
 * one product reach that product's page only. */
export function pageFacts(f, name) {
  const product = productOf(f, name)?.name;
  const { productFacts, unbuilt, ...rest } = f;
  const mine = (k, v) => (v?.[product] ? { [k]: { [product]: v[product] } }
    : {});
  return { ...rest, ...mine('productFacts', productFacts),
    ...mine('unbuilt', unbuilt) };
}

/** Approving is part of what the product does: its own filed facts say
 * so. Its sentences about approving are then the product, not our line. */
const approvesAsWork = (f, product) => list(ownOf(f, product)?.say)
  .some((x) => /\bapprov/i.test(x.fact));

/** How often the approval line is said: each sentence that tells the
 * reader who approves, or, where approving is the product's own work,
 * each such sentence said again. */
function approvalRepeats(f, product, english) {
  const said = sentences(english).filter((s) => /\bapprov\w+/i.test(s)
    && /\b(you|your|we|clients?)\b/i.test(s)).map((s) => s.trim()
    .toLowerCase());
  return approvesAsWork(f, product) ? said.length - new Set(said).size
    : said.length - 1;
}

export function productFaults(f, name, english) {
  const product = productOf(f, name);
  if (!product) return [];
  const filed = lineOf(f, product.name)?.en;
  // the line says who approves; approvals as a part of the product's
  // own work (drawings, authorities, posts) are not that line
  return [
    ...(/\beverything\b/i.test(english)
      ? ['says "everything": name what the product covers'] : []),
    ...written(unbuiltOf(f, product), english)
      .map((w) => `names "${w}", which is not built yet: leave it out`),
    ...written(list(ownOf(f, product)?.never), english)
      .map((w) => `writes "${w}", which this page must not`),
    ...(filed && !english.includes(filed)
      ? [`leaves out the filed line, word for word: "${filed}"`] : []),
    ...(approvalRepeats(f, product, english) > 0
      ? ['says the approval line more than once'] : []),
    ...tableFaults(english),
  ].map((fault) => ({ field: 'english', fault }));
}

/** The code's faults on a page, then the reader's of a product page code
 * passed: its word rows are the reader's to judge there (5br). */
export async function pageMeant(read, f, name, code, page) {
  const product = productOf(f, name);
  if (!read || !product) return code;
  const left = settled(code);
  if (left.length) return left;
  return (await read('page', { facts: { product: product.name,
    notBuilt: unbuiltOf(f, product),
    neverWritten: list(ownOf(f, product)?.never) }, page }))
    .map((fault) => ({ field: 'english', fault }));
}

/** What the writer of a product page is told beside the page rules. */
function filedTask(f, name) {
  const product = productOf(f, name);
  const filed = product && lineOf(f, product.name)?.en;
  if (!filed) return '';
  return ` Say what it covers with this filed sentence, word for word: `
    + `"${filed}" Never write "everything". ${
    approvesAsWork(f, product) ? '' : /\bapprov/i.test(filed)
      ? 'That sentence already gives the approval line: write no other '
        + 'sentence with "approve".' : 'Say the approval line once only.'}`;
}

/** What the writer is told is true of this product today. */
function trueTask(f, name) {
  const own = ownOf(f, productOf(f, name));
  if (!own) return '';
  const never = list(own.never);
  return ` True of this product today, and what sets it apart; say it `
    + `plainly, each point once: ${list(own.say).map((x) => x.fact)
      .join(' ')}${never.length
      ? ` Never write: ${never.join(', ')}.` : ''}`;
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
  const not = unbuiltOf(f, productOf(f, name));
  const without = not.length ? ` Not built yet, so never name or describe: `
    + `${not.join(', ')}.` : '';
  return `${filedTask(f, name)}${own}${without}${trueTask(f, name)}`;
}

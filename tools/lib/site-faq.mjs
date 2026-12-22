// The questions and answers of each product page: 3 or 4, answers of 40
// to 60 words in both languages, from the filed facts only.
import { copyFaults, faultLines } from './site-copy-gates.mjs';
import { seatRepaired } from './site-seat.mjs';
import { slugOf } from './site-facts.mjs';
import { lineOf } from './site-filed.mjs';
import { productOf } from './site-product-page.mjs';
import { resultFaults } from './site-claims.mjs';
import { arabicGroup, sizeFaults } from './site-lines-arabic.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const ANSWER = [40, 60];
const sizeOf = (id) => (id.startsWith('a-') ? ANSWER : null);

const EN = 'You write the frequent questions of one product page of a UAE '
  + 'business website, from the signed facts only: 3 or 4 questions a '
  + 'buyer asks, each answered in 40 to 60 words. No figure, price or '
  + 'promise of a result that the facts do not hold, never "everything". '
  + 'Answer one JSON object {"faq":[{"question","answer"}]}.';

const englishFaults = (f) => (a) => {
  const faq = list(a.faq);
  const out = faq.length >= 3 && faq.length <= 4 ? []
    : ['needs 3 or 4 questions'];
  faq.forEach((x, i) => out.push(
    ...sizeFaults(`a-${i + 1}`, x.answer, sizeOf),
    ...faultLines(copyFaults({ question: x.question, answer: x.answer }, f)),
    ...resultFaults(f, x.answer).map((r) => r.fault)));
  return out.map((fault) => ({ field: 'faq', fault }));
};

const sentOf = (faq) => faq.flatMap((x, i) => [
  { id: `q-${i + 1}`, en: x.question.trim() },
  { id: `a-${i + 1}`, en: x.answer.trim() }]);

/** The group of one product page's questions, and `build`, which gives
 * the page's `faq` from the gate's lines; undefined for other pages. */
export async function faqDraft(ctx, f, name) {
  const product = productOf(f, name);
  if (!product) return undefined;
  const id = slugOf(name).slice(1);
  const said = await seatRepaired(ctx, { role: 'copywriter',
    step: `faq-${id}-en`, system: EN, facts: f, task: JSON.stringify({
      product: product.name, covers: product.about,
      filedLine: lineOf(f, product.name)?.en }) }, englishFaults(f));
  const sent = sentOf(said.faq);
  const group = await arabicGroup(ctx, f, { key: `faq-${id}`,
    step: `faq-${id}-ar`, sent, size: sizeOf });
  const build = (gated) => said.faq.map((_x, i) => {
    const line = (key) => ({ en: sent.find((l) => l.id === key).en,
      ar: gated.find((g) => g.id === key).ar.trim() });
    return { question: line(`q-${i + 1}`), answer: line(`a-${i + 1}`) };
  });
  return { path: slugOf(name), build, group };
}

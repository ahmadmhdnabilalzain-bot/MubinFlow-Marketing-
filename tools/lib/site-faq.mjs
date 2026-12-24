// The questions and answers of each product page, from the filed facts
// only. How many and how long are aims (4za); an empty one is refused.
import { copyFaults, faultLines } from './site-copy-gates.mjs';
import { seatRepaired } from './site-seat.mjs';
import { slugOf } from './site-facts.mjs';
import { lineOf } from './site-filed.mjs';
import { productOf } from './site-product-page.mjs';
import { resultFaults } from './site-claims.mjs';
import { BLOCK } from './aims.mjs';
import { arabicFirst, arabicGroup, arabicLineFaults }
  from './site-lines-arabic.mjs';
import { byCode, wants } from './scope-languages.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const ANSWER = BLOCK;
const sizeOf = (id) => (id.startsWith('a-') ? ANSWER : null);

const EN = 'You write the frequent questions of one product page of a UAE '
  + 'business website, from the signed facts only: the questions a buyer '
  + `asks (3 or 4 is usual), each answered (aim ${ANSWER[0]} to ${
    ANSWER[1]} words). No figure, price or promise of a result that the `
  + 'facts do not hold, never "everything". Answer one JSON object '
  + '{"faq":[{"question","answer"}]}.';

const englishFaults = (f) => (a) => {
  const faq = list(a.faq);
  const out = faq.length ? [] : ['holds no question'];
  faq.forEach((x, i) => out.push(
    ...['question', 'answer'].filter((k) => !String(x?.[k] ?? '').trim())
      .map((k) => `${k} ${i + 1}: is empty`),
    ...faultLines(copyFaults({ question: x.question, answer: x.answer }, f)),
    ...resultFaults(f, x.answer).map((r) => r.fault)));
  return out.map((fault) => ({ field: 'faq', fault }));
};

const sentOf = (faq, key = 'en') => list(faq).flatMap((x, i) => [
  { id: `q-${i + 1}`, [key]: String(x?.question ?? '').trim() },
  { id: `a-${i + 1}`, [key]: String(x?.answer ?? '').trim() }]);

const ASK = 'Write the frequent questions of one product page: the '
  + `questions a buyer asks (3 or 4 is usual), each answered (aim ${
    ANSWER[0]} to ${ANSWER[1]} words). Never "كل شيء". Answer one JSON `
  + 'object {"faq":[{"question","answer"}]}.';

async function arabicFaq(ctx, f, name, id, task) {
  const { said, group } = await arabicFirst(ctx, f, { key: `faq-${id}`,
    step: `faq-${id}-first-ar`, system: ASK, task,
    linesOf: (a) => sentOf(a.faq, 'ar'),
    faults: (lines) => (lines.length ? arabicLineFaults(f, lines)(lines)
      : ['holds no question']) });
  const build = (gated) => said.faq.map((_x, i) => {
    const line = (key) => ({ ar: gated.find((g) => g.id === key).ar.trim() });
    return { question: line(`q-${i + 1}`), answer: line(`a-${i + 1}`) };
  });
  return { path: slugOf(name), build, group };
}

/** The group of one product page's questions, and `build`, which gives
 * the page's `faq` from the gate's lines; undefined for other pages. */
export async function faqDraft(ctx, f, name) {
  const product = productOf(f, name);
  if (!product) return undefined;
  const id = slugOf(name).slice(1);
  const task = JSON.stringify({ product: product.name, covers: product.about,
    filedLine: lineOf(f, product.name)?.[wants(f, 'en') ? 'en' : 'ar'] });
  if (!wants(f, 'en')) return arabicFaq(ctx, f, name, id, task);
  const said = await seatRepaired(ctx, { role: 'copywriter',
    step: `faq-${id}-en`, system: EN, facts: f, task }, englishFaults(f));
  const sent = sentOf(said.faq);
  const group = wants(f, 'ar') ? await arabicGroup(ctx, f, {
    key: `faq-${id}`, step: `faq-${id}-ar`, sent, size: sizeOf })
    : undefined;
  const build = (gated = []) => said.faq.map((_x, i) => {
    const line = (key) => byCode(f, sent.find((l) => l.id === key).en,
      gated.find((g) => g.id === key)?.ar.trim());
    return { question: line(`q-${i + 1}`), answer: line(`a-${i + 1}`) };
  });
  return { path: slugOf(name), build, group };
}

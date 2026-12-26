// What the stand-in writer answers for the home sections and the product
// questions.
import { richCopy, varied } from './site-standins-rich.mjs';

const words = (w, n) => `${Array(n).fill(w).join(' ')}.`;
const AR_ANSWER = words('نعمل', 45);
const sent = (task) => JSON.parse(task.split('\n')[0]);

/** What the Arabic must carry over from the English. */
const kept = (en) => [...(/UAE/.test(en) ? ['الإمارات'] : []),
  ...(en.match(/[A-Z][A-Za-z]+ - [A-Z][a-z]+( [A-Z][a-z]+)?/g) ?? [])];

/** An answer of 45 words: varied in a rehearsal, so the page reads as
 * one page's own words. */
const answer = (lang, key) => (richCopy() ? varied(lang, key, 5)
  : lang === 'ar' ? AR_ANSWER : words('team', 45));

const faq = (task) => ({ faq: ['sales', 'service', 'reports'].map((n) => ({
  question: `What does the ${n} part do?`,
  answer: answer('en', `${task}:${n}`) })) });

const home = (task) => ({ heading: 'Who we are',
  text: 'One company in the UAE with its own products.',
  closing: 'Talk to us', products: sent(task).write.map((product) =>
    ({ product, line: `${product} does its own work.` })) });

/** The Arabic-only answers, written from the facts. */
const arabicFirstSaid = (step, task) => (step.startsWith('home') ? {
  heading: 'من نحن.', text: 'شركة واحدة لها منتجاتها.',
  closing: 'تواصلوا معنا.', products: sent(task).write.map((product) =>
    ({ product, line: 'يؤدي عمله لكم.' })) } : { faq: [1, 2, 3].map((n) =>
  ({ question: 'ماذا تقدمون لنا؟', answer: answer('ar',
    `${task}:${n}`) })) });

/** The answer for a `faq-` or `home-` step. */
export function partSaid(step, task) {
  if (step.endsWith('-first-ar')) return arabicFirstSaid(step, task);
  if (/-en(-|$)/.test(step)) {
    return step.startsWith('home') ? home(task) : faq(task);
  }
  return { lines: sent(task).map(({ id, en }) => ({ id,
    ar: [id.startsWith('a-') ? answer('ar', `${id}:${en}`) : 'نعمل معكم.',
      ...kept(en)].join(' ') })) };
}

// What the stand-in writer answers for the home sections and the product
// questions.
const words = (w, n) => `${Array(n).fill(w).join(' ')}.`;
const AR_ANSWER = words('نعمل', 45);
const sent = (task) => JSON.parse(task.split('\n')[0]);

/** What the Arabic must carry over from the English. */
const kept = (en) => [...(/UAE/.test(en) ? ['الإمارات'] : []),
  ...(en.match(/MubinFlow - [A-Z][a-z]+( [A-Z][a-z]+)?/g) ?? [])];

const faq = () => ({ faq: ['sales', 'service', 'reports'].map((n) => ({
  question: `What does the ${n} part do?`,
  answer: words('team', 45) })) });

const home = (task) => ({ heading: 'Who we are',
  text: 'One company in the UAE with its own products.',
  closing: 'Talk to us', products: sent(task).write.map((product) =>
    ({ product, line: `${product} does its own work.` })) });

/** The Arabic-only answers, written from the facts. */
const arabicFirstSaid = (step, task) => (step.startsWith('home') ? {
  heading: 'من نحن.', text: 'شركة واحدة لها منتجاتها.',
  closing: 'تواصلوا معنا.', products: sent(task).write.map((product) =>
    ({ product, line: 'يؤدي عمله لكم.' })) } : { faq: [1, 2, 3].map(() =>
  ({ question: 'ماذا تقدمون لنا؟', answer: AR_ANSWER })) });

/** The answer for a `faq-` or `home-` step. */
export function partSaid(step, task) {
  if (step.endsWith('-first-ar')) return arabicFirstSaid(step, task);
  if (/-en(-|$)/.test(step)) {
    return step.startsWith('home') ? home(task) : faq();
  }
  return { lines: sent(task).map(({ id, en }) => ({ id,
    ar: [id.startsWith('a-') ? AR_ANSWER : 'نعمل معكم.', ...kept(en)]
      .join(' ') })) };
}

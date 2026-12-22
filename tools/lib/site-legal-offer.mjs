// Legal texts against what the signed brief offers. A filed sentence that
// names a product or data the client does not offer is put to the client
// with the smallest proposed change. The filed page stays word for word:
// nothing is rewritten without the client's approval, and a proposal may
// only take words out.
import { seatRepaired } from './site-seat.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

/** Data and records a sector product may handle: the word in each
 * language; `en` also reads the signed facts. */
const DATA = [
  ['payslip', /\bpay ?slips?\b/i, /قسيمة الراتب|مسير/],
  ['salary file', /\bsalary files?\b/i, /ملف الرواتب/],
  ['payroll', /\bpayroll\b/i, /كشوف الرواتب|مسيّر الرواتب/],
  ['wage protection', /\bwage protection\b/i, /حماية الأجور/],
  ['end-of-service pay', /\bend.of.service\b/i, /نهاية الخدمة/],
  ['e-invoicing', /\be-?invoic\w*/i, /الفوترة الإلكترونية/],
  ['medical records', /\bmedical records?\b/i, /السجلات الطبية/],
  ['passport', /\bpassports?\b/i, /جواز السفر|جوازات السفر/],
  ['card details', /\b(credit |payment )?card details\b/i, /بيانات البطاقة/],
];
const PRODUCT = /\b[A-Z][\w]+ - [A-Z][a-z]+(?: [A-Z][a-z]+)*/g;
const LANGS = [['english', 'en'], ['arabic', 'ar']];

/** What the signed documents say the client offers. */
const offered = (f) => JSON.stringify([f.offerWords, f.sector, f.offer,
  list(f.live), list(f.products).map((p) => [p.name, p.about])]);

const sentences = (text) => String(text ?? '').split('\n')
  .flatMap((l) => l.split(/(?<=[.!?؟])\s+/)).map((s) => s.trim())
  .filter(Boolean);

/** The names in `sentence` that the client does not offer. */
function notOffered(f, sentence, lang, held) {
  const data = DATA.filter(([, en, ar]) => (lang === 'en' ? en : ar)
    .test(sentence) && !en.test(held)).map(([name]) => name);
  const gone = (sentence.match(PRODUCT) ?? [])
    .filter((p) => list(f.live).length && !list(f.live)
      .some((n) => p.startsWith(n) || n.startsWith(p)));
  return [...data, ...gone];
}

/** Every filed sentence that names something not offered. */
export function legalQuestions(f) {
  const held = offered(f);
  return Object.entries(f.legal ?? {}).flatMap(([page, text]) => LANGS
    .flatMap(([language, key]) => sentences(text[key]).map((from) => ({
      page, language, from, names: notOffered(f, from, key, held) }))
      .filter((q) => q.names.length > 0)));
}

const bare = (w) => w.replace(/^[\s.,;:،؛()]+|[\s.,;:،؛()]+$/g, '');
const words = (s) => String(s).split(/\s+/).map(bare).filter(Boolean);
/** Joining words a cut may need to add back. */
const JOINERS = new Set(['and', 'or', 'و', 'أو']);

/** True when `to` is `from` with words only taken out. */
export function onlyCuts(from, to) {
  const have = words(from);
  let at = 0;
  return words(to).every((w) => {
    // a joiner does not move the place reached
    if (JOINERS.has(w)) return true;
    const next = have.indexOf(w, at);
    at = next + 1;
    return next >= 0;
  });
}

const RULES = 'A sentence of a client\'s legal text names things the '
  + 'client does not offer. Answer the sentence with only those words '
  + 'taken out, so it still reads as one sentence. Add no word except '
  + '"and" or "or", change no other word. Answer one JSON object {"to"}.';

const faultsOf = (f, q, held) => (a) => {
  const to = String(a.to ?? '').trim();
  const lang = q.language === 'english' ? 'en' : 'ar';
  const fault = (!to && 'is empty')
    || (!onlyCuts(q.from, to) && 'changes words; only take words out')
    || (notOffered(f, to, lang, held).length
      && `still names ${q.names.join(', ')}`);
  return fault ? [{ field: 'to', fault }] : [];
};

async function proposal(ctx, f, q, n) {
  const said = await seatRepaired(ctx, {
    role: q.language === 'arabic' ? 'arabic-editor' : 'copywriter',
    step: `legal-fix-${q.page}-${q.language}-${n}`, system: RULES, facts: f,
    task: JSON.stringify({ sentence: q.from, takeOut: q.names }) },
  faultsOf(f, q, offered(f)));
  return { ...q, to: String(said.to).trim() };
}

/** The questions with their proposed changes. */
export const legalChanges = (ctx, f) => Promise.all(legalQuestions(f)
  .map((q, n) => proposal(ctx, f, q, n)));

const named = (page) => page.replace(/^./, (c) => c.toUpperCase());

/** One open item for each page that has proposals. */
export const legalOpenItems = (changes) => [...new Set(changes
  .map((c) => c.page))].map((page) => {
  const names = [...new Set(changes.filter((c) => c.page === page)
    .flatMap((c) => c.names))].join(', ');
  return `Your ${named(page)} text names ${names}, which you do not offer. `
    + 'A proposed change is shown with the documents: approving accepts it.';
});

/** The proposals as the client's page shows them, both languages. */
export function changesPage(changes) {
  const text = (lang) => changes.filter((c) => c.language === lang)
    .map((c) => `${named(c.page)}\nNow: ${c.from}\nProposed: ${c.to}`)
    .join('\n\n');
  return { path: 'legal-changes', heading:
    'Proposed changes to your legal texts', english: text('english'),
  arabic: text('arabic') };
}

/** Why a copy leaves a question out; [] when it does not. */
export function legalChangeFaults(f, body) {
  const said = list(body.legalChanges);
  return legalQuestions(f).filter((q) => !said.some((c) => c.page === q.page
    && c.language === q.language && c.from === q.from))
    .map((q) => `site-guard: the ${q.page} text names ${q.names.join(', ')}, `
      + 'not offered, with no proposed change');
}

// Legal texts against what the client offers. A filed sentence that
// names a product not live is put to the client with the smallest cut.
// Data a text names that no filed source mentions is ASKED, never called
// "not offered". The filed page stays word for word: nothing changes
// without the client's approval.
import { seatRepaired } from './site-seat.mjs';
import { all } from './site-all.mjs';
import { codeChanges } from './site-legal-subjects.mjs';
import { chosenOf } from './scope-languages.mjs';
import { joined, languageChanges, pluralOnly } from './site-legal-language.mjs';
import { confirmEdits } from './site-legal-talk.mjs';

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
const LANGS = ['en', 'ar'];
// the step names keep the words they were cached under
const LONG = { en: 'english', ar: 'arabic' };

/** The names of DATA the filed sources mention. */
export const mentionedIn = (text) => DATA.filter(([, en]) => en.test(text))
  .map(([name]) => name);

const sentences = (text) => String(text ?? '').split('\n')
  .flatMap((l) => l.split(/(?<=[.!?؟])\s+/)).map((s) => s.trim())
  .filter(Boolean);

/** The products in `sentence` that are not live. */
const notOffered = (f, sentence) => (sentence.match(PRODUCT) ?? [])
  .filter((p) => list(f.live).length && !list(f.live)
    .some((n) => p.startsWith(n) || n.startsWith(p)));

/** Every filed sentence that names a product not live. */
export function legalQuestions(f) {
  return Object.entries(f.legal ?? {}).flatMap(([page, text]) => LANGS
    .flatMap((language) => sentences(chosenOf(f, text)[language])
      .map((from) => ({
      page, language, from, names: notOffered(f, from) }))
      .filter((q) => q.names.length > 0)));
}

/** The data a page names, in either language, that no filed source and
 * no signed fact mentions: one list for each page. */
export function dataAsks(f) {
  const held = mentionedIn(JSON.stringify([f.offerWords, f.sector, f.offer,
    list(f.products).map((p) => p.about)]));
  const known = new Set([...held, ...list(f.sourced)]);
  return Object.entries(f.legal ?? {}).map(([page, text]) => ({ page,
    names: DATA.filter(([name, en, ar]) => !known.has(name)
      && (en.test(text.en ?? '') || ar.test(text.ar ?? '')))
      .map(([name]) => name) })).filter((a) => a.names.length > 0);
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

const faultsOf = (f, q) => (a) => {
  const to = String(a.to ?? '').trim();
  const fault = (!to && 'is empty')
    || (!onlyCuts(q.from, to) && 'changes words; only take words out')
    || (notOffered(f, to).length && `still names ${q.names.join(', ')}`);
  return fault ? [{ field: 'to', fault }] : [];
};

async function proposal(ctx, f, q, n) {
  const said = await seatRepaired(ctx, {
    role: q.language === 'ar' ? 'arabic-editor' : 'copywriter',
    step: `legal-fix-${q.page}-${LONG[q.language]}-${n}`, system: RULES,
    facts: f,
    task: JSON.stringify({ sentence: q.from, takeOut: q.names }) },
  faultsOf(f, q));
  return { ...q, to: String(said.to).trim(), why: 'not-live' };
}

/** The proposed changes: the cuts and code's own, each sentence's
 * plural address inside them. */
export async function legalChanges(ctx, f) {
  const cuts = await all(legalQuestions(f)
    .map((q, n) => proposal(ctx, f, q, n)));
  const plural = await languageChanges(ctx, f);
  // the writer reads each of the Arabic editor's edits before they go on
  const read = await confirmEdits(ctx, f, [...cuts, ...plural], (c, to) =>
    (c.why === 'language' ? pluralOnly(c.from, to)
      : onlyCuts(c.from, to) && notOffered(f, to).length === 0));
  return joined([...read.slice(0, cuts.length), ...codeChanges(f)],
    read.slice(cuts.length));
}

const named = (page) => page.replace(/^./, (c) => c.toUpperCase());

const SAID = {
  'not-live': (page, names) => `Your ${page} text names ${names}, which is `
    + 'not live.',
  subject: (page, names) => `Your ${page} text names the form subject `
    + `${names}, which the form calls Enquiry.`,
  language: (page) => `Your Arabic ${page} text addresses one person; the `
    + 'proposed edit addresses the reader in the plural, meaning unchanged.',
  product: (page) => `The form now sends the product you pick, which your `
    + `${page} text does not name.`,
};

const proposals = (changes) => [...new Set(changes.map((c) =>
  `${c.page}|${c.why}`))].map((key) => {
  const [page, why] = key.split('|');
  const names = [...new Set(changes.filter((c) => `${c.page}|${c.why}`
    === key).flatMap((c) => c.names))].join(', ');
  return `${SAID[why](named(page), names)} A proposed change is shown with `
    + 'the documents: approving accepts it.';
});

/** The open items the legal texts raise. */
export const legalOpenItems = (f, changes) => [...proposals(changes),
  ...dataAsks(f).map((a) => `Your ${named(a.page)} text names `
    + `${a.names.join(', ')}. Our filed sources do not mention this: do you `
    + 'offer it?')];

/** The proposals as the client's page shows them, both languages. */
export function changesPage(changes) {
  const text = (lang) => changes.filter((c) => c.language === lang)
    .map((c) => `${named(c.page)}\nNow: ${c.from}\nProposed: ${c.to}`)
    .join('\n\n');
  return { path: 'legal-changes', heading:
    'Proposed changes to your legal texts', english: text('en'),
  arabic: text('ar') };
}

/** A cut, code's own words, or a plural address of either. */
const allowed = (c, ours) => onlyCuts(c.from, c.to)
  || pluralOnly(c.from, c.to) || (ours && (ours.to === c.to
  || pluralOnly(ours.to, c.to)));

/** Why a copy leaves a change out, or adds words of its own. */
export function legalChangeFaults(f, body) {
  const said = list(body.legalChanges);
  const same = (a, b) => a.page === b.page && a.language === b.language
    && a.from === b.from;
  const ours = codeChanges(f);
  const lacks = [...legalQuestions(f), ...ours]
    .filter((q) => !said.some((c) => same(c, q)))
    .map((q) => `site-guard: the ${q.page} text names ${q.names.join(', ')}, `
      + 'with no proposed change');
  const added = said.filter((c) => !allowed(c, ours.find((q) => same(c, q))))
    .map((c) => `site-guard: the ${c.page} proposal adds words of its own`);
  return [...lacks, ...added];
}

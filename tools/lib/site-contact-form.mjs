// Every word of the contact form, so the build writes none. The English
// is fixed by code and by the filed Privacy text (what the tick agrees);
// the Arabic is the Arabic seat's, gated with the first screen's lines.
// No word promises a reply time.
import { copyFaults, faultLines } from './site-copy-gates.mjs';
import { engineFaults } from './site-engine-check.mjs';
import { seatRepaired } from './site-seat.mjs';
import { byCode, wants } from './scope-languages.mjs';
import { arabicFirst } from './site-lines-arabic.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const ARABIC = /[\u0600-\u06FF]/;
/** A time in an Arabic form line would read as a promised reply time. */
const TIME = /\d|خلال|ساعة|ساعات|دقيقة|دقائق|يوم|أيام|فور/;

export const hasContact = (f) => list(f.pages)
  .some((p) => /^contact/i.test(p));

/** True when the filed Privacy text has the tick agree a transfer. */
const transfers = (f) => /agree to that transfer/i
  .test(f.legal?.privacy?.en ?? '') || (!wants(f, 'en')
    && /خارج (الدولة|الإمارات)/.test(f.legal?.privacy?.ar ?? ''));

const consentOf = (f) => `I agree that my details are used to answer this `
  + `request${transfers(f) ? ' and that they may be processed outside the '
    + 'UAE, as the Privacy page says' : ''}.`;

/** The English of each word, keyed as the document keeps it. */
export const formEnglish = (f) => ({ name: 'Your name',
  email: 'Your email address', subject: 'Subject',
  question: 'What do you need?', demo: 'Demo', enquiry: 'Enquiry',
  privacy: 'Privacy request', message: 'Your message',
  product: 'Product',
  // 5bi: offered where a product is booked as a walkthrough
  ...(list(f?.products).some((p) => p.label === 'Book a walkthrough')
    ? { walkthrough: 'Book a walkthrough' } : {}),
  consent: consentOf(f), send: 'Send request',
  success: 'Thank you. Your request has been sent.',
  invalid: 'Please fill in every field and tick the box.',
  failed: 'Your request was not sent. Please try again.' });

/** Why the Arabic lines are refused: each sent one must come back. */
const faultsOf = (f, sent) => (back) => sent.flatMap(({ id, en }) => {
  const ar = String(list(back).find((l) => l.id === id)?.ar ?? '').trim();
  if (!ARABIC.test(ar)) return [`${id}: has no Arabic line`];
  if (TIME.test(ar)) return [`${id}: names a time; promise no reply time`];
  return [...faultLines(copyFaults({ [id]: ar }, f)),
    ...engineFaults([{ id, ar, en }])];
});

const RULES = 'You write Modern Standard Arabic for the contact form of a '
  + 'UAE business website, meaning for meaning, addressing the reader in '
  + 'the plural. No claim or time the English does not state. Answer one '
  + 'JSON object {"lines":[{"id","ar"}]}, one for each id given.';

async function arabicOf(ctx, f, en) {
  const sent = Object.entries(en).map(([id, text]) => ({ id, en: text }));
  const faults = faultsOf(f, sent);
  const said = await seatRepaired(ctx, { role: 'arabic-editor',
    step: 'contact-form-ar', system: RULES, facts: f,
    task: JSON.stringify(sent) }, (a) => faults(a.lines)
    .map((fault) => ({ field: 'lines', fault })));
  return { key: 'form', step: 'contact-form', check: faults,
    lines: sent.map((l) =>
      ({ ...l, ar: said.lines.find((x) => x.id === l.id).ar })) };
}

/** What each field is, for a writer given no English. */
const WHAT = { name: 'label of the field for the person\'s name',
  email: 'label of the email address field',
  subject: 'label of the list that says what the message is about',
  question: 'label asking what the person needs',
  demo: 'a choice: asking for a demo', enquiry: 'a choice: an enquiry',
  privacy: 'a choice: a request about personal data',
  message: 'label of the message box', product: 'label of the product list',
  walkthrough: 'a choice: booking a walkthrough',
  send: 'the button that sends the form',
  success: 'thanks, and that the request was sent',
  invalid: 'asks to fill every field and tick the box',
  failed: 'says the request was not sent and asks to try again' };
const consentWhat = (f) => 'the line beside the tick box: the person agrees '
  + 'their details are used to answer this request'
  + (transfers(f) ? ' and may be processed outside the UAE, as the Privacy '
    + 'page says' : '');

const FIRST = 'Write the words of a contact form, one for each id, saying '
  + 'what its `what` describes. Promise no reply time. Answer one JSON '
  + 'object {"lines":[{"id","ar"}]}.';

async function arabicFrom(ctx, f, en) {
  const sent = Object.keys(en).map((id) => ({ id,
    what: WHAT[id] ?? consentWhat(f) }));
  const { group } = await arabicFirst(ctx, f, { key: 'form',
    step: 'contact-form-first-ar', system: FIRST,
    task: JSON.stringify(sent), linesOf: (a) => list(a.lines),
    faults: faultsOf(f, sent) });
  return { ...group, step: 'contact-form' };
}

/** The words written but not yet gated, and how to build the field from
 * the gate's answer; undefined for a site with no contact page. */
export async function contactFormDraft(ctx, f) {
  if (!hasContact(f)) return undefined;
  const en = formEnglish(f);
  const group = !wants(f, 'ar') ? undefined : wants(f, 'en')
    ? await arabicOf(ctx, f, en) : await arabicFrom(ctx, f, en);
  return { group, build: (gated = []) =>
    Object.fromEntries(Object.entries(en).map(([id, text]) => [id,
      byCode(f, text, gated.find((g) => g.id === id)?.ar.trim())])) };
}

/** Why a copy leaves the form without its words; [] when it does not. */
export function formFaults(f, body) {
  if (!hasContact(f)) return [];
  const form = body.contactForm ?? {};
  const missing = Object.keys(formEnglish(f))
    .filter((k) => !form[k]?.en?.trim()
      || (wants(f, 'ar') && !ARABIC.test(form[k]?.ar ?? '')));
  return missing.length ? [`site-guard: the contact form has no words for ${
    missing.join(', ')}`] : [];
}

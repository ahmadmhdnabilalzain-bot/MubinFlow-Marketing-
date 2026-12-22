// arabic-brand-sheet, built by code (W-SITE-DOCS). The brand and product
// names are kept in Latin letters as the brand writes them (LEDGER 4pu).
// The only Arabic is the picked headline: the concept's own, or written
// by a Claude seat and passed by the Arabic gate. Never Gemini.
import { envelopeOf, fit, openItem } from './site-doc-frame.mjs';
import { seatRepaired } from './site-seat.mjs';
import { gateOnce } from './site-gate-lines.mjs';

const name = (kind, latin) => ({ kind, latinForm: fit(latin, 120),
  arabicForm: fit(latin, 160), saidAs: fit(latin, 200),
  inAnArabicLine: 'Kept in Latin letters as written, never translated '
    + 'or transliterated.', confirmation: {
    notKnown: 'Not known: you confirm it on your page.' } });

const FORMATS = [
  ['date', '21/12/2026', 'Day, month, year'],
  ['time', '14:30', '24-hour clock, UAE time'],
  ['price', 'No price is shown', 'Prices are not published'],
  ['phone', '+971 then the number', 'Country code first'],
  ['percentage', '50%', 'Figure then sign'],
  ['unit', '5 km', 'Figure then unit']];

/** The suite's own reason is the agency's own site's only. */
const avoided = (own) => [['CRM', 'customer records software'],
  ['ERP', 'resource planning software']].map(([word, gloss]) => ({
  word, gloss, reason: own ? 'Each product is an all-in-one system for '
    + 'its sector; it is never called by this name.'
    : 'Software shorthand is not used on this site.',
  useInstead: own ? 'The all-in-one system for the sector' : gloss }));

const ARABIC = /[\u0600-\u06FF]/;
const HEADLINE = 'You write Modern Standard Arabic for a UAE business '
  + 'website, meaning for meaning, names kept in Latin letters. No '
  + 'claim the English does not make. Answer one JSON object.';

/** The Arabic of the picked headline: the concept's own, else written by
 * a Claude seat and passed by the Arabic gate. One cached answer, so
 * the sheet and the copy hold the same line. */
export async function headlineAr(ctx, f) {
  if (ARABIC.test(f.concept.headline.ar)) return f.concept.headline.ar;
  const a = await seatRepaired(ctx, { role: 'copywriter',
    step: 'headline-ar', system: HEADLINE, facts: f, task: 'Headline: '
      + `"${f.concept.headline.en}"\nAnswer {"arabic"}.` },
  (x) => (ARABIC.test(x.arabic ?? '') ? []
    : [{ field: 'arabic', fault: 'holds no Arabic' }]));
  const [line] = await gateOnce(ctx, 'headline-ar',
    [{ id: 'arabic', ar: a.arabic, en: f.concept.headline.en }]);
  return line.ar;
}

/** A line with no claim, addressed in the plural: the sheet's sample. */
const SAMPLE = { ar: 'أرسلوا طلبكم عبر النموذج.',
  en: 'Send your request through the form.' };

async function sampleLine(ctx) {
  const [line] = await gateOnce(ctx, 'sheet-sample',
    [{ id: 'sample', ar: SAMPLE.ar, en: SAMPLE.en }]);
  return line.ar;
}

export async function arabicSheet(order, f, ctx) {
  const names = [name('brand', f.client), ...f.live
    .filter((p) => p !== f.client).map((p) => name('product', p))];
  const body = { register: { channels: [{ channel: 'Website',
    register: 'msa', whereAndWhy: 'All pages: one register read by '
      + 'every Arabic reader in the UAE. Sample line in English: '
      + `"${SAMPLE.en}"`,
    sampleLine: fit(await sampleLine(ctx), 300) }],
  address: 'plural', addressRule: 'Speak to readers in the plural, which '
    + 'covers a mixed audience; never to one man or one woman.',
  greetingsAndOccasions: 'No greeting or occasion line on the site.' },
  namesAndTerms: names,
  numbersAndFormats: { digits: 'western', digitsRule:
    'Western digits everywhere, on screen and in links.',
  formats: FORMATS.map(([kind, written, readAloud]) =>
    ({ kind, written, readAloud })),
  calendars: 'Gregorian calendar.' },
  wordsNotUsed: avoided(order.ownSite === true),
  latinNamesInArabicLines: { placement: 'Inside the Arabic line, where '
    + 'the name falls in the sentence.', punctuation: 'Arabic '
    + 'punctuation around it, never inside the name.',
  handlesHashtagsAndAddresses: 'Addresses and handles left to right.' },
  clientConfirmation: { reader: { notKnown:
    'Not known: who reads Arabic on your side.' }, method:
    'You confirm the names on your page.', onlyTheirReaderCanSettle:
    ['Whether any name should also have an Arabic form'] } };
  return { document: { envelope: envelopeOf('arabic-brand-sheet', order,
    [openItem('Confirm that the names stay in Latin letters.'),
      openItem('Social and e-mail are not in this order: their register is '
        + 'set when ordered.', 'arabic-editor')],
    f.versions), body } };
}

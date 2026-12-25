// arabic-brand-sheet, built by code (W-SITE-DOCS). The brand and product
// names are kept in Latin letters as the brand writes them (LEDGER 4pu).
// Every Arabic line passes the Arabic gate; the sheet's own lines go in
// one call. Never Gemini.
import { envelopeOf, openItem } from './site-doc-frame.mjs';
import { seatRepaired } from './site-seat.mjs';
import { gateOnce } from './site-gate-lines.mjs';
import { engineFaults } from './site-engine-check.mjs';
import { formatsOf, gatedLines, smartLeads, wordsNotUsed }
  from './site-sheet-lines.mjs';

export { smartLeads };

const name = (kind, latin) => ({ kind, latinForm: latin,
  arabicForm: latin, saidAs: latin,
  inAnArabicLine: 'Kept in Latin letters as written, never translated '
    + 'or transliterated.', confirmation: {
    notKnown: 'Not known: you confirm it on your page.' } });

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
  (x) => (ARABIC.test(x.arabic ?? '') ? engineFaults([{ id: 'arabic',
    ar: x.arabic, en: f.concept.headline.en }], f.client)
    .map((fault) => ({ field: 'arabic', fault }))
    : [{ field: 'arabic', fault: 'holds no Arabic' }]));
  const [line] = await gateOnce({ ...ctx, confirmChanges: true },
    'headline-ar',
    [{ id: 'arabic', ar: a.arabic, en: f.concept.headline.en }]);
  return line.ar;
}

export async function arabicSheet(order, f, ctx) {
  const lines = await gatedLines({ ...ctx, confirmChanges: true },
    order.ownSite === true, smartLeads(f));
  const names = [name('brand', f.client), ...f.live
    .filter((p) => p !== f.client).map((p) => name('product', p))];
  const body = { register: { channels: [{ channel: 'Website',
    register: 'msa', whereAndWhy: 'All pages: one register read by '
      + 'every Arabic reader in the UAE. Sample line in English: '
      + `"${lines.sample.en}"`,
    sampleLine: lines.sample.ar }],
  address: 'plural', addressRule: 'Speak to readers in the plural, which '
    + 'covers a mixed audience; never to one man or one woman.',
  greetingsAndOccasions: 'No greeting or occasion line on the site.' },
  namesAndTerms: names,
  numbersAndFormats: { digits: 'western', digitsRule:
    'Western digits everywhere, on screen and in links.',
  formats: formatsOf(lines),
  calendars: 'Gregorian calendar, Gulf month names in Arabic.' },
  wordsNotUsed: wordsNotUsed(lines, order.ownSite === true),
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

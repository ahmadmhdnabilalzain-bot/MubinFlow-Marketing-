// arabic-brand-sheet, built by code (W-SITE-DOCS). The brand and product
// names are kept in Latin letters as the brand writes them (LEDGER 4pu).
// The only Arabic is the picked concept's headline, which the Arabic
// editor's gate (Claude seats) has already approved; none is written here.
import { envelopeOf, fit, openItem } from './site-doc-frame.mjs';

const name = (kind, latin) => ({ kind, latinForm: fit(latin, 120),
  arabicForm: fit(latin, 160), saidAs: fit(latin, 200),
  inAnArabicLine: 'Kept in Latin letters as written, never translated '
    + 'or transliterated.', confirmation: { askedOf: 'client',
    notKnown: 'Not known: you confirm it on your page.' } });

const FORMATS = [
  ['date', '21/12/2026', 'Day, month, year'],
  ['time', '14:30', '24-hour clock, UAE time'],
  ['price', 'No price is shown', 'Prices are not published'],
  ['phone', '+971 4 000 0000', 'Country code first'],
  ['percentage', '50%', 'Figure then sign'],
  ['unit', '5 km', 'Figure then unit']];

const avoided = [['CRM', 'customer records software'],
  ['ERP', 'resource planning software']].map(([word, gloss]) => ({
  word, gloss, reason: 'Each product is an all-in-one system for its '
    + 'sector; it is never called by this name.',
  useInstead: 'The all-in-one system for the sector' }));

export function arabicSheet(order, f) {
  const names = [name('brand', f.client), ...f.live
    .filter((p) => p !== f.client).map((p) => name('product', p))];
  const body = { register: { channels: [{ channel: 'Website',
    register: 'msa', whereAndWhy: 'All pages: one register read by '
      + 'every Arabic reader in the UAE.',
    sampleLine: fit(f.concept.headline.ar, 300) }],
  address: 'plural', addressRule: 'Speak to the business, plural.',
  greetingsAndOccasions: 'No greeting or occasion line on the site.' },
  namesAndTerms: names,
  numbersAndFormats: { digits: 'western', digitsRule:
    'Western digits everywhere, on screen and in links.',
  formats: FORMATS.map(([kind, written, readAloud]) =>
    ({ kind, written, readAloud })),
  calendars: 'Gregorian calendar.' },
  wordsNotUsed: avoided,
  latinNamesInArabicLines: { placement: 'Inside the Arabic line, where '
    + 'the name falls in the sentence.', punctuation: 'Arabic '
    + 'punctuation around it, never inside the name.',
  handlesHashtagsAndAddresses: 'Addresses and handles left to right.' },
  clientConfirmation: { reader: { askedOf: 'client', notKnown:
    'Not known: who reads Arabic on your side.' }, method:
    'You confirm the names on your page.', onlyTheirReaderCanSettle:
    ['Whether any name should also have an Arabic form'] } };
  return { document: { envelope: envelopeOf('arabic-brand-sheet', order,
    [openItem('Confirm that the names stay in Latin letters.')]), body } };
}

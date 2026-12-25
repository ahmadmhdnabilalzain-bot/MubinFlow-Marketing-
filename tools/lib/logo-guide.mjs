// The usage guide in the logo zip (LEDGER 4rx, 4rs): print
// specifications, installing the e-mail signature in Gmail, Outlook and
// Apple Mail, and notes on ordering stamps, in English (guide/) and
// formal Arabic (guide/ar/). It reuses the website guide's page
// renderer. It claims nothing about compliance or acceptance by any
// authority: the client checks wording and licence rules with the
// printer, the stamp maker and the authority that issued the licence.
import './logo-tsx.mjs';
import { groupLine, groupList } from './group-line.mjs';
import { SUGGESTED } from './logo-pantone.mjs';
const H = await import(new URL(
  '../../packages/marketing/src/marketing/services/zip-guide-html.ts',
  import.meta.url).href);

export const CARD_MM = [90, 50];
export const BLEED_MM = 3;
export const GUIDE_PATHS = ['guide/index.html', 'guide/ar/index.html'];

// The Arabic of the guide is read from the client store (group
// `logo-guide`, LEDGER 4me): English until its gate record passes.
const A = (k, v) => groupLine('logo-guide', k, v).ar;
const AL = (k) => groupList('logo-guide', k).map((l) => l.ar);

const T = {
  en: {
    title: (n) => `Your ${n} logo and business kit: how to use it`,
    intro: 'Everything in this zip is yours to use. Here is how to print '
      + 'the cards, set up your e-mail signature and order your stamp.',
    introPlain: 'Everything in this zip is yours to use. Here is how to '
      + 'print the cards and set up your e-mail signature.',
    nav: 'Arabic', home: 'English',
    made: 'Made for you by MubinFlow - Marketing.',
    inside: ['logo/: your logo as svg, pdf and png, in English, Arabic, '
      + 'bilingual and stacked versions, in colour, one colour, reversed '
      + 'and black',
      'print/: business cards and letterheads as print-ready PDF files, '
      + 'with '
      + 'bleed and crop marks', 'signature/: your e-mail signature',
      'stamp/: your company stamp as vector files, round and rectangular, '
      + 'in blue and in black',
      'data-sheet.json: the details we used, as you confirmed them',
      'letterhead/: your letterhead as Word files, to type your letters in; '
      + 'its print-ready PDF files are in print/',
      'deck/: your presentation as PowerPoint files',
      'template/: an editable card in your colours, to add a name (SVG)'],
    print: ['Business card size: 90 x 50 mm, with 3 mm bleed on every side '
      + '(the PDF files carry crop marks).', 'Send the print/ PDF files '
      + 'to your printer as they are. Ask for 350 gsm uncoated or silk '
      + 'board for cards unless you prefer another stock.',
      'Colours are set for screen (RGB). Ask your printer to proof the '
      + 'brand colours on the stock you choose before the full run.',
      'Keep the logo clear of the trim edge and do not stretch it. The '
      + 'smallest size it reads at is stated in the kit.'],
    sig: ['Open signature/email-signature-1.html in a browser, select all '
      + 'and copy.', 'Gmail: Settings, See all settings, General, '
      + 'Signature. Create a new signature and paste.',
    'Outlook: Settings, Mail, Compose and reply, Email signature. Paste, '
      + 'then save.', 'Apple Mail: Settings, Signatures. Add a signature, '
      + 'paste it into the right-hand box and untick "Always match my '
      + 'default message font".', 'Send yourself a test and open it on a '
      + 'phone, in light and dark mode.'],
    stamp: ['Give your stamp maker the SVG files in stamp/. They are '
      + 'outlined vectors: no font is needed.', 'Choose round or '
      + 'rectangular, and blue or black ink. Rubber and self-inking '
      + 'stamps both work from the same file.', 'Ask the stamp maker for '
      + 'the impression size they advise; the artwork scales without loss.',
    'Some makers ask to see your trade licence. Check wording and any '
      + 'rules about stamps with the stamp maker and with the authority '
      + 'that issued your licence: we lay out what you gave us and do not '
      + 'confirm what a stamp may say.'],
    dos: ['Use the logo files exactly as supplied.', 'Keep clear space '
      + 'around the logo of at least a quarter of the mark\'s width.',
    'Use the reversed version on dark grounds.', 'Use the one-colour or '
      + 'black version when only one ink is available.', 'Keep the Arabic '
      + 'and English lockups at equal visual weight.'],
    donts: ['Do not stretch, squeeze, rotate or recolour the logo.',
      'Do not add shadows, glows, outlines or other effects.',
      'Do not place it over a busy photograph without the white version.',
      'Do not rebuild the logo or the name in another typeface.',
      'Do not use it smaller than the minimum size stated in the kit.'],
    h: ['What is inside', 'Printing your cards', 'Your e-mail signature',
      'Ordering your stamp', 'Do', 'Don\'t'],
  },
  ar: {
    title: (n) => A('title', { name: n }),
    intro: A('intro'),
    introPlain: A('intro_plain'),
    nav: 'English',
    made: A('made'),
    // inside_5 names the digital card the logo order no longer makes (4wy):
    // it stays in the approved set until that set is judged again
    inside: AL('inside').filter((l) => !l.includes('vcard/')),
    // the approved set still states the old card size: that line is left
    // off until the set is judged again; the template line is English only
    print: AL('print').filter((l) => !/85 ?[×x] ?55/.test(l)),
    sig: AL('sig'),
    stamp: AL('stamp'), dos: AL('dos'), donts: AL('donts'),
    h: AL('h'),
  },
};

const ARABIC = /[\u0600-\u06FF]/;

/** The opening line. A line still held in English is left off the
 * Arabic page. */
const introOf = (t, lang, stamp) => {
  const line = stamp ? t.intro : t.introPlain;
  return lang === 'ar' && !ARABIC.test(line) ? '' : line;
};

/** One page of the guide, in one language. */
export function guidePage(lang, name, langs = ['en', 'ar'], stamp = true) {
  const t = T[lang], one = langs.length === 1;
  // a one-language kit holds no file of the other (5bf)
  const inside = one && lang === 'en' ? t.inside.map((x) => x.replace(
    'in English, Arabic, bilingual, stacked and mark-only',
    'in English, stacked and mark-only')) : t.inside;
  // no stamp in the delivery: the guide promises none
  const listed = stamp ? inside
    : inside.filter((x) => !x.includes('stamp/:'));
  const lists = [listed, t.print, t.sig, t.stamp, t.dos, t.donts];
  const sections = lists.map((items, i) => ({
    heading: t.h[i], items: items.map(H.esc), ordered: i === 2 }))
    .filter((_, i) => stamp || i !== 3);
  return H.renderPage({ lang, dir: lang === 'ar' ? 'rtl' : 'ltr',
    title: t.title(name), intro: introOf(t, lang, stamp), sections,
    after: [`<p lang="en" dir="ltr">Pantone references in `
      + `logo/print-colours.txt are ${SUGGESTED}.</p>`, `<p>${t.made}</p>`],
    nav: one ? [] : [{ href: lang === 'en' ? 'ar/index.html'
      : '../index.html', text: t.nav, lang: lang === 'en' ? 'ar' : 'en' }] });
}

const pathOf = (l) => l === 'en' ? 'guide/index.html' : 'guide/ar/index.html';

export const guideFiles = (name, langs, stamp) => langs.map((l) => ({
  path: pathOf(l),
  bytes: Buffer.from(guidePage(l, name, langs, stamp)) }));

/** README.txt of the logo zip, in the chosen languages (the Arabic
 * part only once it is gated, so no English is printed twice). */
export function readme(name, paths, langs) {
  const L = (k) => groupLine('logo-guide', k, { name });
  const gated = L('readme_title').ar !== L('readme_title').en;
  const stamp = paths.some((x) => x.startsWith('stamp/'));
  const ar = !langs.includes('ar') || !gated ? [] : [
    L('readme_title').ar,
    L(stamp ? 'readme_pointer' : 'readme_plain').ar, '', L('readme_made').ar]
    // a line still held in English is not said twice
    .filter((x) => x === '' || ARABIC.test(x));
  const en = !langs.includes('en') ? [] : [
    `${name}: your logo and business kit`, '',
    `Open guide/index.html first: it explains printing${stamp
      ? ',' : ' and'} your e-mail`,
    `signature${stamp ? ' and your stamp' : ''}.${langs.includes('ar')
      ? ' The Arabic guide is guide/ar/index.html.' : ''}`,
    '', 'Made for you by MubinFlow - Marketing.'];
  return [...en, ...(en.length && ar.length ? [''] : []), ...ar, '',
    ...(en.length ? ['Files:'] : []),
    ...paths.map((p) => `  ${p}`), ''].join('\n');
}

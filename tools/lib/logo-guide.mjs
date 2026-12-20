// The usage guide in the logo zip (LEDGER 4rx, 4rs): print
// specifications, installing the e-mail signature in Gmail, Outlook and
// Apple Mail, and notes on ordering stamps, in English (guide/) and
// formal Arabic (guide/ar/). It reuses the website guide's page
// renderer. It claims nothing about compliance or acceptance by any
// authority: the client checks wording and licence rules with the
// printer, the stamp maker and the authority that issued the licence.
import { arabicIn, arabicShown } from './client-arabic.mjs';
const arIn = arabicIn('lib-logo-guide');
const H = await import(new URL(
  '../../packages/marketing/src/marketing/services/zip-guide-html.ts',
  import.meta.url).href);

export const CARD_MM = [85, 55];
export const BLEED_MM = 3;
export const GUIDE_PATHS = ['guide/index.html', 'guide/ar/index.html'];

const T = {
  en: {
    title: (n) => `Your ${n} logo and business kit: how to use it`,
    intro: 'Everything in this zip is yours to use. Here is how to print '
      + 'the cards, set up your e-mail signature and order your stamp.',
    nav: 'Arabic', home: 'English',
    made: 'Made for you by MubinFlow - Marketing.',
    inside: ['logo/: your logo as svg, pdf and png, in English, Arabic, '
      + 'bilingual and stacked versions, in colour, one colour, reversed '
      + 'and black',
      'print/: business cards and letterheads as print-ready PDFs, with '
      + 'bleed and crop marks', 'signature/: your e-mail signature',
      'stamp/: your company stamp as vector files, round and rectangular, '
      + 'in blue and in black', 'card/ and vcard/: your digital card',
      'data-sheet.json: the details we used, as you confirmed them'],
    print: ['Business card size: 85 x 55 mm, with 3 mm bleed on every side '
      + '(the PDFs carry crop marks).', 'Send the print/ PDFs to your '
      + 'printer as they are. Ask for 350 gsm uncoated or silk board for '
      + 'cards unless you prefer another stock.',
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
    title: (n) =>
      arIn("k001", `Your ${n} logo and business kit: how to use it`, { s0: n }),
    intro:
      arIn("k002",
        "Everything in this zip is yours to use. Here is how to print "
        + "the cards, set up your e-mail signature and order your stamp."),
    nav: 'English', home: 'العربية',
    made: arIn("k003", 'Made for you by MubinFlow - Marketing.'),
    inside: [
      arIn("k004",
        "logo/: your logo as svg, pdf and png, in English, Arabic, "
        + "bilingual and stacked versions, in colour, one colour, reversed "
        + "and black"),
    arIn("k005",
      "print/: business cards and letterheads as print-ready PDFs, with "
      + "bleed and crop marks"),
    arIn("k006", 'signature/: your e-mail signature'),
      arIn("k007",
        "stamp/: your company stamp as vector files, round and "
        + "rectangular, in blue and in black"),
    arIn("k008", 'card/ and vcard/: your digital card'),
    arIn("k009",
      "data-sheet.json: the details we used, as you confirmed them")],
    print: [
      arIn("k010",
        "Business card size: 85 x 55 mm, with 3 mm bleed on every side "
        + "(the PDFs carry crop marks)."),
              arIn("k011",
          "Send the print/ PDFs to your printer as they are. Ask for 350 "
          + "gsm uncoated or silk board for cards unless you prefer "
          + "another stock."),
                arIn("k012",
          "Colours are set for screen (RGB). Ask your printer to proof "
          + "the brand colours on the stock you choose before the full run."),
                arIn("k013",
          "Keep the logo clear of the trim edge and do not stretch it. "
          + "The smallest size it reads at is stated in the kit.")],
    sig: [
      arIn("k014",
        "Open signature/email-signature-1.html in a browser, select all "
        + "and copy."),
              arIn("k015",
          "Gmail: Settings, See all settings, General, Signature. Create "
          + "a new signature and paste."),
                arIn("k016",
          "Outlook: Settings, Mail, Compose and reply, Email signature. "
          + "Paste, then save."),
    arIn("k017",
      "Apple Mail: Settings, Signatures. Add a signature, paste it into "
      + "the right-hand box and untick \"Always match my default message "
      + "font\"."),
    arIn("k018",
      "Send yourself a test and open it on a phone, in light and dark "
      + "mode.")],
    stamp: [
      arIn("k019",
        "Give your stamp maker the SVG files in stamp/. They are "
        + "outlined vectors: no font is needed."),
              arIn("k020",
          "Choose round or rectangular, and blue or black ink. Rubber "
          + "and self-inking stamps both work from the same file."),
                arIn("k021",
          "Ask the stamp maker for the impression size they advise; the "
          + "artwork scales without loss."),
                arIn("k022",
          "Some makers ask to see your trade licence. Check wording and "
          + "any rules about stamps with the stamp maker and with the "
          + "authority that issued your licence: we lay out what you gave "
          + "us and do not confirm what a stamp may say.")],
    dos: [arIn("k023", 'Use the logo files exactly as supplied.'),
      arIn("k024",
        "Keep clear space around the logo of at least a quarter of the "
        + "mark's width."),
              arIn("k025", 'Use the reversed version on dark grounds.'),
                arIn("k026",
          "Use the one-colour or black version when only one ink is "
          + "available."),
                arIn("k027",
          "Keep the Arabic and English lockups at equal visual weight.")],
    donts: [
      arIn("k028", 'Do not stretch, squeeze, rotate or recolour the logo.'),
      arIn("k029", 'Do not add shadows, glows, outlines or other effects.'),
      arIn("k030",
        "Do not place it over a busy photograph without the white "
        + "version."),
      arIn("k031", 'Do not rebuild the logo or the name in another typeface.'),
      arIn("k032",
        "Do not use it smaller than the minimum size stated in the kit.")],
    h: [arIn("k033", 'What is inside'), arIn("k034", 'Printing your cards'),
      arIn("k035", 'Your e-mail signature'),
      arIn("k036", 'Ordering your stamp'), arIn("k037", 'Do'), arIn("k038",
        'Don\'t')],
  },
};

/** One page of the guide, in one language. */
export function guidePage(lang, name) {
  const t = T[lang];
  const lists = [t.inside, t.print, t.sig, t.stamp, t.dos, t.donts];
  const sections = lists.map((items, i) => ({
    heading: t.h[i], items: items.map(H.esc), ordered: i === 2 }));
  return H.renderPage({ lang, dir: lang === 'ar' ? 'rtl' : 'ltr',
    title: t.title(name), intro: t.intro, sections,
    after: [`<p>${t.made}</p>`],
    nav: [{ href: lang === 'en' ? 'ar/index.html' : '../index.html',
      text: t.nav, lang: lang === 'en' ? 'ar' : 'en' }] });
}

export const guideFiles = (name) => ['en', 'ar'].map((l) => ({
  path: l === 'en' ? 'guide/index.html' : 'guide/ar/index.html',
  bytes: Buffer.from(guidePage(l, name)) }));

/** README.txt of the logo zip: English, then the Arabic lines once
 * they have a passing record (LEDGER 4me); until then English only. */
export function readme(name, paths) {
  const lines = [`${name}: your logo and business kit`, '',
    'Open guide/index.html first: it explains printing, your e-mail',
    'signature and your stamp. The Arabic guide is guide/ar/index.html.',
    '', 'Made for you by MubinFlow - Marketing.', '', 'Files:',
    ...paths.map((p) => `  ${p}`), ''];
  if (!arabicShown('lib-logo-guide')) return lines.join('\n');
  return [...lines.slice(0, 5),
    arIn('k039', `${name}: your logo and business kit`, { s0: name }),
    arIn('k040', 'Open guide/index.html first.'),
    arIn('k041', 'The Arabic guide is guide/ar/index.html.'), '',
    lines[5], arIn('k042', lines[5]), ...lines.slice(6)].join('\n');
}

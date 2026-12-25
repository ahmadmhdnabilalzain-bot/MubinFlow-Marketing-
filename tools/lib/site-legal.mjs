// Privacy and Terms (W-SITE-DOCS): no model writes legal text. The
// client's own text, when the order holds it in both languages, is
// carried word for word; without it the page is an open item for the
// client, is left out of the copy and is marked "later" in the brief,
// so the build does not publish it. No claim of compliance.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { LEGAL, slugOf } from './site-facts.mjs';
import { enquiryAt } from './site-cta.mjs';
import { textOf as pageText } from './site-page-text.mjs';
import { byCode, wants } from './scope-languages.mjs';

/** A filed text as it was filed; a changed one is refused. */
function read(entry) {
  if (!entry?.file || !fs.existsSync(path.resolve(entry.file))) return '';
  const text = fs.readFileSync(path.resolve(entry.file), 'utf8').trim();
  const now = crypto.createHash('sha256').update(text).digest('hex');
  if (now !== entry.sha256) throw new Error(`site-legal: ${entry.file} `
    + 'changed since it was filed; file it again with `legal`');
  return text;
}

/** `order.legalTexts`, filed by `legal`: pages with English, and the
 * Arabic original where the client has one. */
export function legalOf(order) {
  return Object.fromEntries(Object.entries(order.legalTexts ?? {})
    .map(([k, v]) => [k, { en: read(v?.en), ar: read(v?.ar) }])
    .filter(([, v]) => v.en));
}

const textOf = (f, name) => f.legal?.[slugOf(name).slice(1)];

/** A legal page whose text the client has not given. */
export const missingLegal = (f, name) => LEGAL.test(name)
  && !textOf(f, name)?.en;

/** A legal page published in English alone. */
export const englishOnly = (f, name) => LEGAL.test(name)
  && Boolean(textOf(f, name)?.en) && !textOf(f, name)?.ar;

export const legalItem = (name) => `${name}: not written or published `
  + 'until you send your own text.';

export const arabicItem = (name) => `${name}: no Arabic original is on `
  + 'file, so the Arabic site links the English page, marked as English, '
  + 'until you send your Arabic text.';

const ONLY = 'This page is available in English only.';
/** One Arabic name for each page, everywhere it is named. */
const AR_NAME = { privacy: 'سياسة الخصوصية', terms: 'شروط الاستخدام' };
const EN_NAME = { privacy: 'Privacy policy', terms: 'Terms of use' };
/** Our own search description of each page, never the legal text. */
const ABOUT = {
  privacy: { en: 'What we collect on this website, why, who sees it, how '
    + 'long it is kept and how to ask us about your data.',
  ar: 'ما نجمعه في هذا الموقع وسبب جمعه ومدة حفظه وكيف تسألون عن بياناتكم.' },
  terms: { en: 'The terms that apply when you use this website and send us '
    + 'a request through its form.',
  ar: 'الشروط التي تسري عند استخدام هذا الموقع وإرسال طلب عبر نموذجه.' } };
const keyOf = (name) => slugOf(name).slice(1);
/** The page's Arabic name is the client's own first heading. */
const arName = (f, name) => /^#+\s*(.+)$/m.exec(textOf(f, name)?.ar
  ?? '')?.[1].trim() ?? AR_NAME[keyOf(name)] ?? 'نص قانوني';
/** A search title says whose page it is: the filed copyright line's name,
 * where it fits. */
const titled = (f, title) => {
  const owner = /^©\s*\d{4}\s+(.+)$/.exec((f.footer?.lines ?? [])
    .find((l) => l.startsWith('©')) ?? '')?.[1];
  const whole = owner ? `${title} | ${owner}` : title;
  return whole.length <= 60 ? whole : title;
};
/** A plain notice of ours, never a translation of the legal text. */
const AR_ONLY = 'هذه الصفحة متاحة باللغة الإنجليزية فقط.';

/** Our own Arabic beside a legal text (its title, the button, the
 * English-only notice), as lines for the Arabic gate. The client's text
 * is never among them: its words are the client's and stay as filed. */
export function legalLines(f, name) {
  const { ar } = textOf(f, name);
  const own = arName(f, name);
  const title = EN_NAME[keyOf(name)] ?? name;
  const about = ABOUT[keyOf(name)];
  const lines = [{ id: 'title', ar: ar ? own : `${own} (بالإنجليزية)`,
    en: ar ? title : `${title} (in English)` },
  { id: 'cta', ar: 'تواصلوا معنا', en: 'Contact us' },
  ...(about ? [{ id: 'description', ar: about.ar, en: about.en }] : []),
  ...(ar ? [] : [{ id: 'notice', ar: AR_ONLY, en: ONLY }])];
  // with no English site, our Arabic is gated as it stands
  return wants(f, 'en') ? lines : lines.map(({ en: _ref, ...l }) => l);
}

/** The page row of the client's own text. `lines`: what the Arabic gate
 * approved of `legalLines`; there is no row without them. */
export function legalRow(f, name, lines) {
  const { en, ar } = textOf(f, name);
  const said = (id) => {
    const line = lines?.find((l) => l.id === id)?.ar?.trim();
    if (!line) throw new Error(`site-legal: ${name}: no approved ${id}`);
    return line;
  };
  const about = ABOUT[keyOf(name)];
  const arabic = wants(f, 'ar');
  return { heading: EN_NAME[keyOf(name)] ?? name, path: slugOf(name),
    purpose: `The client's own ${name} text, word for word.`,
    text: pageText({ ...(wants(f, 'en') ? { english: en.trim(),
      titleEn: titled(f, EN_NAME[keyOf(name)] ?? name),
      descriptionEn: about?.en ?? `The ${name} page.` } : {}),
      ...(arabic ? { arabic: ar ? ar.trim() : said('notice'),
        titleAr: titled(f, said('title')),
        descriptionAr: said(about ? 'description' : 'title') } : {}) }),
    ...(arabic ? { gloss: ar ? en.trim() : ONLY } : {}),
    ...(arabic && !ar ? { englishOnly: true } : {}),
    callsToAction: [{ label: byCode(f, 'Contact',
      arabic ? said('cta') : undefined),
      destination: enquiryAt(f) }],
    evidence: [] };
}

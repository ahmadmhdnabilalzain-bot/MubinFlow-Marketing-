// Privacy and Terms (W-SITE-DOCS): no model writes legal text. The
// client's own text, when the order holds it in both languages, is
// carried word for word; without it the page is an open item for the
// client, is left out of the copy and is marked "later" in the brief,
// so the build does not publish it. No claim of compliance.
import fs from 'node:fs';
import path from 'node:path';
import { LEGAL, slugOf } from './site-facts.mjs';

/** `order.legalTexts`: { privacy: { en: file, ar: file } }. */
export function legalOf(order) {
  const read = (f) => (f && fs.existsSync(path.resolve(f))
    ? fs.readFileSync(path.resolve(f), 'utf8').trim() : '');
  return Object.fromEntries(Object.entries(order.legalTexts ?? {})
    .map(([k, v]) => [k, { en: read(v?.en), ar: read(v?.ar) }])
    .filter(([, v]) => v.en && v.ar));
}

const textOf = (f, name) => f.legal?.[slugOf(name).slice(1)];

/** A legal page whose text the client has not given. */
export const missingLegal = (f, name) => LEGAL.test(name)
  && !textOf(f, name);

export const legalItem = (name) => `${name}: not written or published `
  + 'until you send your own text in English and Arabic.';

const AR_NAME = { privacy: 'سياسة الخصوصية', terms: 'الشروط' };

/** The page row of the client's own text; the titles are plain names. */
export function legalRow(f, name) {
  const { en, ar } = textOf(f, name);
  const nameAr = AR_NAME[slugOf(name).slice(1)] ?? 'نص قانوني';
  return { heading: name, path: slugOf(name),
    purpose: `The client's own ${name} text, word for word.`,
    english: en.trim(), arabic: ar.trim(), gloss: en.trim(),
    callsToAction: [{ label: { en: 'Contact', ar: 'تواصل معنا' },
      destination: '/contact' }],
    seo: { titleEn: name, descriptionEn: `The ${name} page.`,
      titleAr: nameAr, descriptionAr: nameAr },
    evidence: [] };
}

// Privacy and Terms (W-SITE-DOCS): no model writes legal text. The
// client's own text, when the order holds it in both languages, is
// carried word for word; without it the page is an open item for the
// client, is left out of the copy and is marked "later" in the brief,
// so the build does not publish it. No claim of compliance.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { LEGAL, slugOf } from './site-facts.mjs';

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

const AR_NAME = { privacy: 'سياسة الخصوصية', terms: 'الشروط' };
/** A plain notice of ours, never a translation of the legal text. */
const AR_ONLY = 'هذه الصفحة متاحة باللغة الإنجليزية فقط.';

/** The page row of the client's own text; the titles are plain names. */
export function legalRow(f, name) {
  const { en, ar } = textOf(f, name);
  const own = AR_NAME[slugOf(name).slice(1)] ?? 'نص قانوني';
  const nameAr = ar ? own : `${own} (بالإنجليزية)`;
  return { heading: name, path: slugOf(name),
    purpose: `The client's own ${name} text, word for word.`,
    english: en.trim(), arabic: ar ? ar.trim() : AR_ONLY,
    gloss: ar ? en.trim() : 'This page is available in English only.',
    ...(ar ? {} : { englishOnly: true }),
    callsToAction: [{ label: { en: 'Contact', ar: 'تواصل معنا' },
      destination: '/contact' }],
    seo: { titleEn: name, descriptionEn: `The ${name} page.`,
      titleAr: nameAr, descriptionAr: nameAr },
    evidence: [] };
}

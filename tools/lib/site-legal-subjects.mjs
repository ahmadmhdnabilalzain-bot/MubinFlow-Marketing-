// The form and the filed legal texts name the same things. The legal
// text is the client's own: where it quotes the privacy subject, the
// form takes its words; where it quotes a subject the form lacks, or
// leaves out the product the form sends, a change is PROPOSED with fixed
// words from this file, never a model's. Pure.
import { chosenOf } from './scope-languages.mjs';
const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ar'];
const QUOTED = { en: /'([^'\n]{3,60})'/g, ar: /«([^»\n]{3,60})»/g };
const FORM = { en: /\bform\b/i, ar: /النموذج/ };
const PRIVACY = { en: /privacy/i, ar: /خصوصية/ };
/** A catch-all subject the form calls by another name. */
const CATCH_ALL = { en: ['Something else', 'Enquiry'],
  ar: ['أمر آخر', 'استفسار'] };
/** [the filed words, the same words with the product named]. */
const PRODUCT = { en: ['and the subject you choose',
  ', the product and the subject you choose'],
ar: ['، والموضوع الذي', '، والمنتج، والموضوع الذي'] };

const sentences = (text) => String(text ?? '').split('\n')
  .flatMap((l) => l.split(/(?<=[.!?؟])\s+/)).map((s) => s.trim())
  .filter(Boolean);

/** Each filed sentence with its page and language. */
const filed = (f) => Object.entries(f.legal ?? {}).flatMap(([page, text]) =>
  LANGS.flatMap((key) => sentences(chosenOf(f, text)[key])
    .map((from) => ({ page, language: key, key, from }))));

/** The privacy subject's label in the words the legal text quotes. */
export function quotedPrivacy(f) {
  const out = {};
  for (const s of filed(f).filter((x) => FORM[x.key].test(x.from))) {
    const hit = [...s.from.matchAll(QUOTED[s.key])].map((m) => m[1])
      .find((q) => PRIVACY[s.key].test(q));
    if (hit) out[s.key] ??= hit;
  }
  return out;
}

const change = (s, to, names, why) =>
  ({ page: s.page, language: s.language, from: s.from, to, names, why });

function subjectChange(s) {
  const [old, ours] = CATCH_ALL[s.key];
  const quoted = [...s.from.matchAll(QUOTED[s.key])].map((m) => m[1]);
  if (!FORM[s.key].test(s.from) || !quoted.includes(old)) return [];
  return [change(s, s.from.replace(old, ours), [old], 'subject')];
}

function productChange(f, s) {
  const [old, next] = PRODUCT[s.key];
  if (list(f.live).length < 2 || s.page !== 'privacy'
    || !s.from.includes(old)) return [];
  const joined = s.key === 'en'
    ? s.from.replace(` ${old}`, next) : s.from.replace(old, next);
  return [change(s, joined, [s.key === 'en' ? 'product' : 'المنتج'],
    'product')];
}

/** Every change code itself proposes to the filed legal texts. */
export const codeChanges = (f) => filed(f).flatMap((s) =>
  [...subjectChange(s), ...productChange(f, s)]);

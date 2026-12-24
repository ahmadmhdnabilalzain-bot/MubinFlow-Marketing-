// The one place that decides the languages of a social piece (LEDGER
// 5bf): the client's answer, never a default. Every other file asks
// here.
import { arabicLines } from './social-arabic.mjs';

const NAMES = { en: 'English', ar: 'Arabic' };
const ALLOWED = ['en', 'ar', 'en,ar'];

/** ['en'], ['ar'] or ['en', 'ar']; the first is the main one. */
export function languagesOf(brief) {
  const v = brief?.languages;
  if (v === undefined) {
    throw new Error('the brief has no language answer: ask the client '
      + 'which languages before any work (LEDGER 5bf)');
  }
  if (!Array.isArray(v) || !ALLOWED.includes(v.join(','))) {
    throw new Error(`the brief's languages are ${JSON.stringify(v)}: `
      + 'they must be ["en"], ["ar"] or ["en", "ar"]');
  }
  return [...v];
}

export const namesOf = (langs, by = ' and ') =>
  langs.map((l) => NAMES[l]).join(by);

/** The file name's mark: the main picture has none. */
export const fileTag = (lang, langs) => lang === langs[0] ? '' : `-${lang}`;

const obj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const keep = (o, langs) => {
  if (obj(o)) for (const l of Object.keys(NAMES)) {
    if (!langs.includes(l)) delete o[l];
  }
};

/** Takes out of a written piece, in place, what was not asked for. */
export function onlyAsked(w, langs) {
  const d = w.design;
  for (const x of [w.caption, d?.copy, d?.trend?.reply, d?.trend?.labels,
    ...(d?.slides ?? []), ...(d?.variants?.hooks ?? []),
    ...(d?.variants?.ctas ?? []), d?.loop?.line]) keep(x, langs);
  return w;
}

/** The asked languages a caption does not hold. */
export const lostCaptions = (caption, langs) => langs.filter((l) =>
  typeof caption?.[l] !== 'string' || !caption[l].trim());

/** A spoken or moving word in a language the order did not ask for. */
export function filmLanguageFaults(w, langs) {
  const out = [];
  const walk = (v, key) => {
    // a two-letter code under these keys is a language (5bf)
    if (['lang', 'language', 'dub'].includes(key)
      && (NAMES[v] || /^[a-z]{2}$/.test(v))) {
      if (!langs.includes(v)) out.push(`${key} "${v}" is not a language `
        + `of this order: use ${langs.map((l) => `"${l}"`).join(' or ')}`);
    } else if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) walk(x, k);
    }
  };
  walk([w.motion, w.film]);
  return out;
}

/** Arabic anywhere in a piece of an order that asked for none. */
export const strayArabic = (w, langs) => langs.includes('ar') ? []
  : arabicLines(w).map((l) => `${l.id.split('#')[0]} holds Arabic, which `
    + 'this order did not ask for: write it in English');

// Reading what a client asked for, only from the words of a field that
// states the content language; a mention anywhere else is not a request.
const SAYS = {
  en: /english|\ben\b|[إا]نج?ليز|[إا]نكليز/i,
  ar: /arab|emirati|\bar\b|عرب|[إا]ماراتي/i };
const BOTH = /\bboth\b|bilingual|كلتا|كلا|اللغتين|الاثنين|ثنائي/i;
const ONLY = /\bonly\b|\bstrictly\b|فقط/i;
const no = (name) => new RegExp('\\b(?:no|not|without)\\s+(?:(?:in|any'
  + `|need for|the)\\s+){0,2}${name}\\b`, 'gi');
const NOT = { en: no('english'), ar: no('arabic') };
const NOT_AR = /(?:بدون|بلا|دون|ليس[تَ]?)\s+(?:باللغة\s+)?(?:ال)?عربي?ة?/g;

/** The languages a content-language answer asks for, or undefined. */
export function languagesAsked(text) {
  if (typeof text !== 'string' || !text.trim()) return undefined;
  const t = text.replace(NOT.en, ' ').replace(NOT.ar, ' ')
    .replace(NOT_AR, ' ');
  const en = SAYS.en.test(t), ar = SAYS.ar.test(t);
  if (BOTH.test(t) || (en && ar)) return ['en', 'ar'];
  if (ar) return ['ar'];
  if (en || text.search(NOT.ar) >= 0 || text.search(NOT_AR) >= 0) {
    return ['en'];
  }
  return text.search(NOT.en) >= 0 ? ['ar'] : undefined;
}

/** The order's languages from every place a client may state them: the
 * form's choice (English is its untouched default), the chat's answer,
 * the signed brief, then the voice-over's language, which adds Arabic
 * to English unless it says Arabic only. Undefined: nothing asked. */
export function requestedLanguages({ form, chat, brief, voice }) {
  if (form?.includes('ar')) return languagesOf({ languages: form });
  const said = languagesAsked(chat) ?? languagesAsked(brief);
  if (said) return said;
  if (!languagesAsked(voice)?.includes('ar')) return undefined;
  return ONLY.test(voice) ? ['ar'] : ['en', 'ar'];
}

// The words of a website copy that a correction may touch, each with an
// address ("pages/2/text/en/seoTitle"), and an edit put into the document.
// What the client filed (their legal text) and what code reads (paths,
// ids, product names) has no address, so no edit can reach it.
import { LEGAL } from './site-facts.mjs';

const CLOSED = new Set(['path', 'destination', 'product', 'products',
  'screen', 'gloss', 'id', 'type', 'checked', 'confidence', 'status',
  'approver', 'purpose', 'brief', 'selfCheck', 'legalChanges',
  'languageSwitch']);

const isLegal = (v) => typeof v?.heading === 'string'
  && typeof v.path === 'string' && LEGAL.test(v.heading);

/** [{ at, text }] of every text open to a correction. */
export function editable(v, at = '') {
  if (typeof v === 'string') return [{ at, text: v }];
  if (!v || typeof v !== 'object') return [];
  const shut = isLegal(v) ? ['heading'] : [];
  // a legal page's words are the client's: only its search lines are ours
  const open = isLegal(v) && v.text ? { ...v, text: Object.fromEntries(
    Object.entries(v.text).map(([code, { body: _, ...seo }]) =>
      [code, seo])) } : v;
  return Object.entries(open).filter(([k]) => !CLOSED.has(k)
    && !shut.includes(k)
    && !(k === 'evidence' && Array.isArray(v[k])))
    .flatMap(([k, x]) => editable(x, at ? `${at}/${k}` : k));
}

/** How often `from` stands in `text`. */
export const timesIn = (text, from) => (from
  ? String(text).split(from).length - 1 : 0);

const walk = (body, keys) => keys.reduce((o, k) => o?.[k], body);

/** The text at an address, or undefined. */
export const textAt = (body, at) => walk(body, at.split('/'));

/** A copy of `body` with the edits in it, in order. */
export function edited(body, edits) {
  const out = structuredClone(body);
  for (const { at, from, to } of edits) {
    const keys = at.split('/');
    const last = keys.pop();
    const own = walk(out, keys);
    if (timesIn(own?.[last], from) === 1) {
      own[last] = own[last].split(from).join(to);
    }
  }
  return out;
}

/** The home page's headline is one text in three places. */
export const sameEnglish = (at) => at.replace(/(^|\/)ar(?=\/|$)/g, '$1en');

/** An edit kept before the words were held by language code. */
export const newAddress = (at) => at
  .replace(/\/(english|arabic)$/, (_, l) => `/text/${l.slice(0, 2) === 'ar'
    ? 'ar' : 'en'}/body`)
  .replace(/\/seo\/(title|description)(En|Ar)$/, (_, f, l) =>
    `/text/${l.toLowerCase()}/seo${f[0].toUpperCase()}${f.slice(1)}`);

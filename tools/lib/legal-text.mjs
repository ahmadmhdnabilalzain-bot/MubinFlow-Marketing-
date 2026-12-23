// The client's own legal text read from their own site (W-SITE-DOCS):
// which address may be read, and what makes a text whole. The reader has
// already dropped menus and footers; here only the markdown marks go,
// every word stays. Pure.
const ARABIC = /[\u0621-\u064A]/g;
const LATIN = /[A-Za-z]/g;
const ENDS = /[.!?؟:)\]"”'»⁩]$/;
const MIN = 200;

/** The order's own domain: `order.domain`, else the signed intake's. */
export function domainOf(order, intake) {
  const said = order.domain ?? intake?.floor?.domain?.value ?? '';
  return /\b(?:[a-z0-9-]+\.)+[a-z]{2,}\b/i.exec(said)?.[0]
    .toLowerCase() ?? '';
}

export function urlFault(url, domain) {
  let u;
  try { u = new URL(url); } catch { return `"${url}" is not an address`; }
  const host = u.hostname.toLowerCase();
  return u.protocol === 'https:' && (host === domain
    || host === `www.${domain}`) ? ''
    : `${url} is not an https page of the order's own domain ${domain}`;
}

/** Invisible controls a page adds around numbers and names; a filed
 * document may not hold them, and they are not words. */
const HIDDEN = new RegExp('[\\u0000-\\u0008\\u000b-\\u001f'
  + '\\u007f-\\u009f\\u202a-\\u202e\\u2066-\\u2069]', 'g');

/** Headings and paragraphs as plain text: no emphasis, links, escapes
 * or invisible controls. */
export const plainText = (markdown) => String(markdown ?? '')
  .replace(HIDDEN, '')
  .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/(\*\*|__)(.+?)\1/g, '$2')
  .replace(/\\([\\`*_{}[\]()#+\-.!>])/g, '$1')
  .replace(/\n{3,}/g, '\n\n').trim();

/** Why this is not a whole text in `lang`; [] when it is. */
export function textFaults(text, lang, notes = []) {
  const out = [];
  if (text.length < MIN) out.push(`the text is empty or too short (${
    text.length} characters)`);
  else if (notes.some((n) => /text cut/.test(n))
    || !ENDS.test(text)) out.push('the text looks cut: it does not end '
    + 'as a whole text');
  const ar = text.match(ARABIC)?.length ?? 0;
  const latin = text.match(LATIN)?.length ?? 0;
  if (lang === 'ar' && ar <= latin) out.push('the text is not Arabic');
  if (lang === 'en' && ar > latin) out.push('the text is not English');
  return out;
}

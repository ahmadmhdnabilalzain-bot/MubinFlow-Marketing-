// LEDGER 5bk: a product that is named is ready; no readiness mark ("live",
// "coming soon") stands by it. The word stays free where it means
// something else (a record that updates as people work, a go-live step),
// and a sentence that bans a mark is not one.
const NEGATED = /\b(?:no|not|never|without|nothing|any|drop)\b|لا |بدون/i;
const MARKS = [
  /\bcoming[ -]soon\b|قريباً|قريبا\b/i,
  /^\s*(?:live|متاح|مباشر)\s*[.!]?\s*$/i,
  /\(\s*live\b[^)]*\)|\blive\s*[·•|]|[:—]\s*live\s*(?:[;.)]|$)/i,
  /\blive\s+marks?\b|\bmark(?:s|ed)?\b[^.;,]{0,15}\blive\b/i,
  /\b(?:is|are|now)\s+live\b|\bproducts?\s+live\b/i,
  /\blive\s+(?:[\w-]+\s+)?products?\b/i,
];
const sentences = (s) => String(s).split(/(?<=[.!?؟])\s+/);

const marked = (s) => sentences(s).some((x) => !NEGATED.test(x)
  && MARKS.some((m) => m.test(x)));

/** Faults for every string of a document that marks readiness; a field
 * named for the mark itself counts even when its words are new. */
export function readinessFaults(body, at = '') {
  if (typeof body === 'string') {
    return marked(body) ? [`5bk: ${at || 'text'} marks readiness: "${
      body.trim().slice(0, 60)}"`] : [];
  }
  if (!body || typeof body !== 'object') return [];
  // a maker's own self-check is never shown to anyone
  return Object.entries(body).flatMap(([k, v]) => {
    if (k === 'selfCheck') return [];
    const here = at ? `${at}.${k}` : k;
    return /^liveMark$/.test(k) && v ? [`5bk: ${here} marks readiness`]
      : readinessFaults(v, here);
  });
}

const BLOCKS = new RegExp(
  '</?(?:p|li|h[1-6]|div|span|a|td|th|section|figcaption)\\b[^>]*>', 'i');

/** The same over a built page: each block of the words it shows. */
export const markedPage = (html) => String(html)
  .replace(/<(head|script|style)\b[\s\S]*?<\/\1>/gi, ' ')
  .split(BLOCKS).map((t) => t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '))
  .filter((t) => t.trim()).flatMap((t) => readinessFaults(t));

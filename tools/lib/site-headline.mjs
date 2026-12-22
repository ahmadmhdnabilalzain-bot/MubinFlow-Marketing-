// The Arabic home headline (W-SITE-DOCS). The signed line speaks to one
// person, the Arabic brand sheet to many: the page takes its plural, the
// same words with only the address changed. English stays word for word.
/** Verb forms of the signed lines that address one person. A list: a new
 * form is added here when a headline brings it. */
const ONE_PERSON = /(?:تؤديه|تؤديها|تديره|تديرها)(?![\u0621-\u065F])/;
/** An imperative to one person that opens the line. */
const ONE_ORDER = new RegExp('^(?:شاهد|اكتشف|اطلب|ابدأ|احجز|تعرف|تعرّف)'
  + '(?![\\u0621-\\u065F])');
/** A plural-of-address ending. */
const PLURAL = /(?:وا|ون|ونه|ونها|كم|وه)$/;

/** Vowel marks, stops and the direction mark are not words. */
const words = (t) => String(t).replace(/[\u200F\u064B-\u065F.،!؟]/g, '')
  .split(/\s+/).filter(Boolean);
const moved = (from, to) => from === to
  || (to.slice(0, 3) === from.slice(0, 3) && PLURAL.test(to));

/** Faults of the "# " line of the Arabic home page against `signed`. */
export function headlineFaults(signed, arabic) {
  const h1 = /^# (.+)$/m.exec(String(arabic))?.[1] ?? '';
  const want = words(signed ?? '');
  const got = words(h1);
  const out = [];
  if (ONE_PERSON.test(h1) || ONE_ORDER.test(h1)) {
    out.push('the headline addresses one person: write it in the plural');
  }
  if (want.length && !(got.length === want.length
    && want.every((w, i) => moved(w, got[i])))) {
    out.push('the "# " line must be the signed headline, changing only the '
      + 'address to the plural');
  }
  return out.map((fault) => ({ field: 'arabic', fault }));
}

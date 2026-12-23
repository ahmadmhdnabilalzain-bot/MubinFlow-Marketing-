// Made-up claims in a page's plain words: a quotation with a person or
// role attached, and a percentage or count claimed as a result, are each
// refused unless the order's file says the same, word for word.
import { decodeEntities } from './html-entities.mjs';
import { parseMounts } from './web-mounts.mjs';

const NEEDS_FILE = { testimonials: 'testimonials', 'price-table': 'prices' };

/** A claims block of a client who filed nothing is taken off the page:
 * the page is built without it, and none of its words go out. */
export function withoutUnfiled(html, onFile) {
  const notes = [];
  let out = html;
  for (const m of parseMounts(html).reverse()) {
    const need = NEEDS_FILE[m.id];
    if (!need || m.broken || onFile?.[need]?.length) continue;
    out = out.slice(0, m.start) + out.slice(m.end);
    notes.push(`${m.id}: left off, the client filed no ${need}`);
  }
  return { html: out, notes };
}

const AR = '٠١٢٣٤٥٦٧٨٩';
const plain = (s) => decodeEntities(String(s).replace(/<[^>]*>/g, ' '))
  .replace(/[٠-٩]/g, (d) => AR.indexOf(d)).replace(/٪/g, '%')
  .replace(/\s+/g, ' ').trim();
const bare = (s) => plain(s).replace(/^["'“”«»]+|["'“”«»]+$/g, '').trim();

const visible = (html) => String(html).replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<(head|style|script|svg|template)\b[\s\S]*?<\/\1>/gi, ' ');
const BLOCKS = new RegExp('</?(?:p|li|h[1-6]|div|section|td|th|br|figure|'
  + 'article)\\b[^>]*>', 'gi');
const linesOf = (html) => visible(html).split(BLOCKS).map(plain)
  .filter(Boolean);

const tag = (names) => new RegExp(`<(${names})\\b[^>]*>([\\s\\S]*?)</\\1>`,
  'gi');
const inner = (s, names) => [...s.matchAll(tag(names))].map((m) => m[2]);

/** [quote, who] pairs the page's markup attributes. */
function marked(html) {
  const out = [];
  let rest = visible(html);
  for (const f of inner(rest, 'figure')) {
    const who = inner(f, 'figcaption').join(' ');
    for (const q of inner(f, 'blockquote|q')) out.push([q, who]);
  }
  rest = rest.replace(tag('figure'), ' ');
  for (const q of inner(rest, 'blockquote')) {
    const who = inner(q, 'cite|footer').join(' ');
    out.push([q.replace(tag('cite|footer'), ' '), who]);
  }
  return out.filter(([, who]) => plain(who));
}

const Q = '["“«]([^"“”«»]{8,400})["”»]';
const NAME = '[A-Z\\u0621-\\u064A][^.!?:;"“”«»]{0,59}';
const DASHED = new RegExp(`${Q}\\s*[—–-]\\s*(${NAME})`, 'g');
const SAID = new RegExp(`(${NAME}?)\\s+(?:said|says|told us|قال|قالت|يقول|تقول)`
  + `\\s*[:,]?\\s*${Q}`, 'g');
const written = (line) => [
  ...[...line.matchAll(DASHED)].map((m) => [m[1], m[2]]),
  ...[...line.matchAll(SAID)].map((m) => [m[2], m[1]])];

function quoteFaults(html, testimonials) {
  const pairs = [...marked(html), ...linesOf(html).flatMap(written)];
  return pairs.filter(([q, who]) => !testimonials.some((t) => bare(t.quote)
    === bare(q) && plain(who).startsWith(plain(t.by))))
    .map(([q, who]) => `quote: "${bare(q).slice(0, 60)}" attributed to "${
      plain(who).slice(0, 40)}" is not a testimonial on file, word for word; `
      + 'take it out');
}

const N = '\\d[\\d,.]*';
const RESULT = '(?:more|less|fewer|faster|increase[ds]?|growth|grew|boost\\w*|'
  + 'reduc\\w+|sav(?:e[ds]?|ings)|higher|lower|rise|rose|improv\\w+|satisf\\w+|'
  + 'success\\w*|retention|conversions?|return on|ROI|زيادة|نمو|أسرع|أكثر|أقل|'
  + 'توفير|خفض|تحسن|رضا|نجاح|ارتفاع)';
const COUNTED = '(?:clients|customers|patients|projects|students|guests|'
  + 'businesses|companies|families|reviews|orders|bookings|members|'
  + 'عميل|عملاء|زبون|زبائن|مريض|مرضى|مشروع|مشاريع|طالب|طلاب|أسرة|تقييم)';
const GAP = '[^.!?؟%\\d]{0,30}?';
const CLAIMS = [
  new RegExp(`${N}\\s?(?:%|[x×](?![a-z]))${GAP}${RESULT}`, 'gi'),
  new RegExp(`${RESULT}${GAP}${N}\\s?(?:%|[x×](?![a-z]))`, 'gi'),
  // a limit of a plan ("up to 5 users") is not a count of results
  new RegExp(`(?<!(?:up to|for|حتى)\\s)(?<![\\d,.])${N}\\+?\\s`
    + `(?:[\\p{L}-]+\\s){0,2}?${COUNTED}(?![\\p{L}])`, 'giu'),
];

function resultFaults(html, words) {
  const file = words.map((w) => plain(w).toLowerCase());
  const found = linesOf(html).flatMap((l) => CLAIMS.flatMap((re) =>
    [...l.matchAll(re)].map((m) => m[0])));
  return [...new Set(found)].filter((c) => !file.some((f) =>
    f.includes(c.toLowerCase()))).map((c) => `result claimed: "${c}" is not `
    + 'on file in the client\'s own words; take it out');
}

/** Faults of a page's words. `onFile`: { testimonials, words } where
 * `words` are all the client's filed answers. */
export function claimTextFaults(page, onFile = {}) {
  const { html } = withoutUnfiled(page, onFile);
  return [...quoteFaults(html, onFile.testimonials ?? []),
    ...resultFaults(html, [...(onFile.words ?? []),
      ...(onFile.testimonials ?? []).map((t) => t.quote)])];
}

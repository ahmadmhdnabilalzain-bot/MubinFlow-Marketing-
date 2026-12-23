// The claims a section may carry, held to the client's file, and the
// shape each page section needs. Each refusal is a sentence.
import { decodeEntities } from '../../html-entities.mjs';
import { childCount } from '../fx/scroll-check.mjs';
import { altFaults } from '../fx/checks.mjs';

const AR = '٠١٢٣٤٥٦٧٨٩';
/** The words of a piece of markup, digits and quote marks made plain. */
const plain = (s) => decodeEntities(String(s).replace(/<br\s*\/?>/gi, ' ')
  .replace(/<[^>]*>/g, ' ')).replace(/[٠-٩]/g, (d) => AR.indexOf(d))
  .replace(/\s+/g, ' ').trim();
const bare = (s) => plain(s).replace(/^["'“”«»]+|["'“”«»]+$/g, '').trim();
const all = (s, re) => [...s.matchAll(re)].map((m) => m[1] ?? m[0]);
const tag = (name) => new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`,
  'gi');
const UNIT = '(?:AED|Dhs?\\.?|درهم|د\\.إ|US\\$|\\$|€|£)';
const AMOUNT = new RegExp(`${UNIT}\\s?\\d[\\d,.]*|\\d[\\d,.]*\\s?(?:${UNIT}`
  + ')', 'gi');

/** Amounts in the words that no price on file holds. */
function strayAmounts(id, words, onFile) {
  const filed = (onFile?.prices ?? []).map((p) => plain(p.price));
  return all(words, AMOUNT).filter((a) => !filed.some((f) => f === a
    || all(f, AMOUNT).includes(a))).map((a) => `${id}: the amount "${a}" `
    + 'is not on file as a price of the client; take it out');
}

function testimonials(id, inner, onFile) {
  const filed = onFile?.testimonials ?? [];
  if (!filed.length) return [`${id}: the order holds no client testimonial `
    + 'on file (intake field "testimonials": quote and by); ask the client, '
    + 'and place no testimonials block until then'];
  const figures = all(inner, tag('figure'));
  const out = figures.length ? [] : [`${id}: each testimonial is a <figure> `
    + 'with a <blockquote> and a <figcaption>'];
  for (const f of figures) {
    const quote = bare(all(f, tag('blockquote')).join(' '));
    const who = plain(all(f, tag('figcaption')).join(' '))
      .replace(/[,–—-]+/g, ' ').replace(/\s+/g, ' ').trim();
    const hit = filed.some((q) => bare(q.quote) === quote
      && [q.by, `${q.by} ${q.role ?? ''}`].some((w) => plain(w)
        .replace(/[,–—-]+/g, ' ').replace(/\s+/g, ' ') === who));
    if (!hit) out.push(`${id}: "${quote.slice(0, 40)}" by "${who}" is not a `
      + 'testimonial on file, word for word');
  }
  const rest = inner.replace(tag('figure'), ' ');
  const heads = all(rest, /<h[2-4]\b[^>]*>([\s\S]*?)<\/h[2-4]>/gi);
  if (plain(rest.replace(/<h[2-4]\b[\s\S]*?<\/h[2-4]>/gi, ' '))) {
    out.push(`${id}: the mount holds only headings and figures`);
  }
  if (heads.some((h) => /\d|["“”«»]/.test(plain(h)))) {
    out.push(`${id}: a heading here may not carry a figure or a quote`);
  }
  return out;
}

function priceTable(id, inner, onFile) {
  const filed = onFile?.prices ?? [];
  if (!filed.length) return [`${id}: the order holds no client price on `
    + 'file (intake field "prices": item and price); ask the client, and '
    + 'place no price table until then'];
  const plans = inner.split(/<[a-z]+\b[^>]*\sdata-plan\b[^>]*>/i).slice(1);
  if (!plans.length) return [`${id}: mark each plan's element data-plan, `
    + 'with its name in <h3> and its price in an element with data-price'];
  return plans.flatMap((p) => {
    const item = plain(all(p, tag('h3'))[0] ?? '');
    const price = plain(/<([a-z]+)\b[^>]*\sdata-price\b[^>]*>([\s\S]*?)<\/\1>/i
      .exec(p)?.[2] ?? '');
    return filed.some((f) => plain(f.item) === item
      && plain(f.price) === price) ? [] : [`${id}: "${item}" at "${price}" `
      + 'is not a price on file'];
  });
}

const links = (s) => all(s, /<a\b[^>]*\shref\s*=/gi).length;
const need = (ok, id, what) => (ok ? [] : [`${id}: the mount ${what}`]);

const SHAPES = {
  hero: (i) => [...need(all(i, /<h[12]\b/gi).length === 1, 'hero',
    'holds one h1 or h2'), ...need(links(i) >= 1, 'hero',
    'holds at least one link')],
  'process-steps': (i) => need(all(i, /<li\b/gi).length >= 2
    && /<ol\b/i.test(i), 'process-steps', 'holds an <ol> of at least 2 <li>'),
  faq: (i) => need(all(i, /<summary\b/gi).length >= 2, 'faq',
    'holds at least 2 <details>, each a <summary> and its answer'),
  'site-footer': (i) => need(links(i) >= 1 && childCount(i) >= 1,
    'site-footer', 'holds at least one link'),
  'contact-location': (i) => need(/<address\b/i.test(i)
    && /href\s*=\s*["'](tel:|mailto:|https:\/\/)/i.test(i),
  'contact-location', 'holds an <address> and a call, mail or map link'),
  'compare-table': (i) => need(/<thead\b/i.test(i) && /<tbody\b/i.test(i)
    && /<caption\b/i.test(i), 'compare-table',
  'holds a <table> with a <caption>, a <thead> and a <tbody>'),
};
const CHECKS = { testimonials, 'price-table': priceTable,
  ...Object.fromEntries(Object.entries(SHAPES).map(([id, f]) =>
    [id, (_, inner) => f(inner)])) };

/** Faults of one page section: its shape, and every claim in it. */
export function claimFaults(d, inner, files, onFile) {
  if (d.package !== 'tools/web-runtime') return [];
  const out = [...(CHECKS[d.id]?.(d.id, inner, onFile) ?? [])];
  out.push(...strayAmounts(d.id, plain(inner), onFile));
  if (d.id !== 'testimonials' && /<(blockquote|q)\b/i.test(inner)) {
    out.push(`${d.id}: a quotation belongs in the testimonials block`);
  }
  if (/<img\b/i.test(inner)) {
    out.push(...altFaults(d.id, inner));
    const srcs = /<img\b[^>]*\ssrc\s*=\s*["']\/?([^"']*)/gi;
    for (const m of inner.matchAll(srcs)) {
      if (!files.includes(m[1])) out.push(`${d.id}: the picture "${m[1]}" is `
        + 'not a file of this order');
    }
  }
  return out;
}

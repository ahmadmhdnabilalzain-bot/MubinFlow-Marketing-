// The spec of the technical layer for a page the web-developer seat
// built (LEDGER 4tc): read from the page itself and the order, never
// invented. The address (origin) comes from the order or the caller; a
// build with none is filed without the layer and the gate refuses it.
import { decode, faqOf, textOf } from './seo-geo-page.mjs';

const clip = (s, max) => {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '');
};

/** The origin of an order's site, or null. */
export function originOf(order, deps = {}) {
  const v = deps.origin ?? order.origin ?? order.site?.origin
    ?? (order.site?.domain && `https://${order.site.domain}`) ?? null;
  return v ? String(v).replace(/\/$/, '') : null;
}

/** { spec } for one built page, or { why } when it cannot be made. */
export function specFromPage(order, html, deps = {}) {
  const origin = originOf(order, deps);
  if (!origin) return { why: 'the order names no site address (origin)' };
  const lang = /<html[^>]*\blang="([a-z]{2})/i.exec(html)?.[1] ?? 'en';
  const title = textOf(/<title>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '');
  const p = /<p\b[^>]*>([\s\S]*?)<\/p>/i.exec(html)?.[1] ?? '';
  const description = clip(decode(textOf(p)), 155);
  // the page's own first picture is the page's social image
  const img = /<img\b[^>]*>/i.exec(html)?.[0] ?? '';
  const image = /\bsrc="([^"]+)"/i.exec(img)?.[1];
  const imageAlt = decode(/\balt="([^"]*)"/i.exec(img)?.[1] ?? '');
  // a Q and A the page shows (a <details> list, as the accordion block
  // writes it) is also told to the search engines as FAQPage
  const faq = faqOf(html).map((f) => [decode(f.q), decode(f.a)]);
  const name = deps.name ?? order.brand?.name ?? order.client ?? title;
  const now = deps.now ?? new Date().toISOString().slice(0, 10);
  return { spec: { origin, now, name, brand: name,
    summary: description, facts: [], org: { name },
    pages: [{ path: '/', lang, title, description, core: true,
      ...(image ? { image, ...(imageAlt ? { imageAlt } : {}) } : {}),
      ...(faq.length ? { faq } : {}),
      home: true, homeLabel: name }] } };
}

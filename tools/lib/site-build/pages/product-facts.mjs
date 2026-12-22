// What a product page is built from. A brief page is a product page when
// a product of website-copy's first screen carries its name; its words
// and screens are that product's. Nothing here writes a word.
import { wordFaults } from './words.mjs';

const norm = (s) => String(s ?? '').trim().toLowerCase();

/** The product's filed captures on the order, Arabic variants apart. */
const capturesOf = (name, ctx) => (ctx.captures ?? [])
  .filter((a) => a.product === name && ctx.screens[a.id]
    && !/-(ar|phone)$/.test(a.id))
  .map((a) => a.id);

/** The product group a page is about, or null. The first product opens
 * on its desk of signed screens; a later one with filed captures opens
 * into its app and shows them all. */
export function productOf(page, ctx) {
  const want = norm(page.name);
  const at = ctx.first?.groups.findIndex((g) => norm(g.product.en)
    .endsWith(` - ${want}`)) ?? -1;
  if (at < 0) return null;
  const group = ctx.first.groups[at];
  const all = capturesOf(group.product.en, ctx);
  const filed = at ? all : [];
  const signed = group.screens.filter((id) => ctx.screens[id]);
  // the first product's own further captures stand beside its sections
  const extra = at ? [] : all.filter((id) => !signed.includes(id));
  const screens = filed.length ? filed : [...signed, ...extra];
  return { name: group.product.en, live: group.live, note: group.note,
    window: filed.length > 0, screens, signed: group.screens, extra };
}

/** Each product's first screen, in the first screen's order. */
export const leadScreens = (ctx) => (ctx.first?.groups ?? [])
  .map((g) => ({ name: g.product.en,
    id: capturesOf(g.product.en, ctx)[0]
      ?? g.screens.find((id) => ctx.screens[id]) }))
  .filter((x) => x.id);

const WORDS = [['live', 'liveMark'], ['note', 'demoLabel']];

/** Why a product page cannot be composed: every missing part by name. */
export function productFaults(page, ctx, languages) {
  const product = productOf(page, ctx);
  if (!product) return [];
  const at = `website-copy page "${page.name}"`;
  const out = WORDS.flatMap(([key, field]) => languages
    .filter((lang) => !product[key]?.[lang])
    .map((lang) => `${at} (${product.name}): no ${lang} "${field}" in `
      + 'firstScreen'));
  if (!page.copy.callsToAction.length) out.push(`${at}: no call to action`);
  if (!page.doc.en.sections.length) out.push(`${at}: no "## " section`);
  if (!product.screens.length) out.push(`${at}: no screens of ${
    product.name} on the order`);
  return [...out, ...wordFaults(page, ctx.facts)];
}

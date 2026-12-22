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

/** What a phone reads of a screen: its twin, else a detail of whole
 * cards. */
const reads = (s) => s.phone ?? s.detail;
const ratio = (s) => reads(s).h / reads(s).w;

// shapes this close stand level as one scene
const LEVEL = 0.1;

/** For two products: one screen each that the home page does not show,
 * of one shape; among level pairs the second's latest capture, then the
 * nearer shape; null without. */
export function scenePair(ctx) {
  const shown = new Set((ctx.first?.groups ?? []).flatMap((g) => g.screens));
  const [a, b] = (ctx.first?.groups ?? []).map((g) => capturesOf(
    g.product.en, ctx).filter((id) => !shown.has(id)
    && reads(ctx.screens[id]) && ctx.screens[id].type));
  const all = (a ?? []).flatMap((x) => (b ?? []).map((y) => [x, y]));
  const apart = ([x, y]) => Math.abs(ratio(ctx.screens[x])
    - ratio(ctx.screens[y]));
  const off = (m) => Number(apart(m) > LEVEL);
  const best = all.sort((m, n) => off(m) - off(n)
    || b.indexOf(n[1]) - b.indexOf(m[1]) || apart(m) - apart(n))[0];
  return best ? ctx.first.groups.slice(0, 2).map((g, i) => ({
    name: g.product.en, id: best[i] })) : null;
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

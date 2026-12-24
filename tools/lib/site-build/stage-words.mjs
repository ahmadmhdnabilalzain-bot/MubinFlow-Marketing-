// The first screen's facts, joined: words from website-copy's
// `firstScreen`, screens from the signed concept, each product's
// destination from the home page's own calls to action. Nothing here
// writes a word; what is missing stays missing and is refused.
import { keyOf } from './inputs.mjs';

/** The concept's screens in the order its motion names them. */
const inTurn = (concept) => {
  const at = (id) => {
    const i = String(concept.motion ?? '').indexOf(id);
    return i < 0 ? Infinity : i;
  };
  return [...concept.screenIds ?? []].sort((a, b) => at(a) - at(b));
};

/** Screens a product owns by the order's assets; the one product with
 * none listed there owns the rest. */
export function screensOf(products, concept, assets = []) {
  const all = inTurn(concept);
  const listed = new Set(assets.map((a) => a.id));
  const owned = products.map((name) => all.filter((id) => assets
    .some((a) => a.id === id && a.product === name)));
  const bare = owned.flatMap((s, i) => (s.length || assets
    .some((a) => a.product === products[i]) ? [] : [i]));
  if (bare.length === 1) owned[bare[0]] = all.filter((id) => !listed.has(id));
  // one the concept names no screen of (added after it) shows its own
  return owned.map((s, i) => (s.length ? s : assets
    .filter((a) => a.product === products[i]).map((a) => a.id)));
}

/** A menu word's address: the page of that name; "Home" the front page;
 * a word naming no page leads to the products row. */
const menuTo = (word, i, pages) => {
  const page = pages.find((p) => p.key === keyOf(word.en));
  if (page) return page.key === 'home' ? '/' : `/${page.key}`;
  return i === 0 ? '/' : '/#products';
};

/** The staged first screen, or null when the copy gives none. */
export function stageOf(copy, { pages, concept, assets }) {
  const first = copy.firstScreen;
  if (!first) return null;
  const names = first.products ?? [];
  const screens = screensOf(names, concept, assets);
  const calls = pages[0].copy.callsToAction ?? [];
  const groups = names.map((name, i) => ({
    product: { en: name, ar: name },
    live: first.liveMark,
    note: first.demoLabel,
    action: first.actions?.find((a) => a.product === name)?.label,
    screens: screens[i],
    to: calls[i]?.destination,
    // one short line per screen, where the copy gives them
    lines: copy.turns && Object.fromEntries(copy.turns
      .filter((t) => t.product === name).map((t) => [t.screen, t.line])),
  }));
  const menu = (first.menu ?? []).map((w, i) => ({ ...w,
    to: menuTo(w, i, pages) }));
  return { headline: first.headline, lead: first.lead, groups, menu };
}

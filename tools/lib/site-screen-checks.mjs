// The free guard of the first screen's words (W-SITE-DOCS): the English
// is the signed concept's, word for word; each Arabic line is Arabic,
// keeps the product names and meets the copy's bans; its headline is the
// home page's own. Pure.
import { copyFaults } from './site-copy-gates.mjs';
import { englishOfScreen } from './site-first-screen.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

/** [name, the line's {en,ar}, the signed English] of every line. */
const linesOf = (s, en) => [['headline', s.headline, en.headline],
  ['lead', s.lead, en.lead], ['liveMark', s.liveMark, en.liveMark],
  ...(en.demoLabel || s.demoLabel
    ? [['demoLabel', s.demoLabel, en.demoLabel]] : []),
  ...en.actions.map((a, i) => [`action-${i + 1}`,
    list(s.actions)[i]?.label, a]),
  ...en.menu.map((m, i) => [`menu-${i + 1}`, list(s.menu)[i], m])];

const countsOf = (s, en) => [['actions', s.actions, en.actions],
  ['menu', s.menu, en.menu], ['products', s.products, en.products]]
  .filter(([, got, want]) => list(got).length !== want.length)
  .map(([name]) => `${name}: not as many as the signed concept gives`);

const arabicFaults = (f, en, name, ar, said) => (!/[\u0600-\u06FF]/
  .test(ar ?? '') ? [`${name}: ar: has no Arabic line`]
  : [...en.products.filter((p) => said.includes(p) && !ar.includes(p))
    .map((p) => `${name}: ar: lost the name ${p}`),
  ...copyFaults({ [name]: ar }, f).map((x) => `${name}: ar: ${x.fault}`)]);

const homeH1 = (body) => /^# (.+)$/m.exec(list(body.pages)
  .find((p) => p.path === '/')?.text?.ar?.body
    ?? '')?.[1];

/** The line shown at each turn of the scroll meets the same bans. */
export const turnFaults = (f, body) => list(body.turns).flatMap((t, i) =>
  ['en', 'ar'].flatMap((lang) => copyFaults({ x: t.line?.[lang] ?? '' }, f)
    .map((x) => `site-guard: turns: ${i + 1}: ${lang}: ${x.fault}`)));

export function screenFaults(f, concept, body) {
  let en;
  try {
    en = englishOfScreen(concept);
  } catch (e) {
    return [`site-guard: ${e.message}`];
  }
  if (!en) return [];
  const s = body.firstScreen;
  if (!s) return ['site-guard: firstScreen is missing'];
  const h1 = homeH1(body);
  return [...countsOf(s, en), ...list(s.products).filter((p, i) =>
    p !== en.products[i] || list(s.actions)[i]?.product !== p)
    .map((p) => `products: ${p} heads another group`),
  ...linesOf(s, en).flatMap(([name, line, said]) => [
    ...(line?.en === said ? [] : [`${name}: en: not the signed words`]),
    ...arabicFaults(f, en, name, line?.ar, said)]),
  ...(h1 && s.headline?.ar !== h1
    ? ['headline: ar: differs from the home page heading'] : [])]
    .map((x) => `site-guard: firstScreen ${x}`);
}

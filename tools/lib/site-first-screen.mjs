// The first screen's words of website-copy (W-SITE-DOCS). The English is
// taken by code, word for word, from the signed concept: no model writes
// it. The Arabic is the Arabic seat's, through the Arabic gate; the
// headline's is the concept's own signed line. A missing line is refused.
import { copyFaults, faultLines } from './site-copy-gates.mjs';
import { gateOnce } from './site-gate-lines.mjs';
import { pairedFaults } from './site-engine-check.mjs';
import { seatRepaired } from './site-seat.mjs';
import { byCode, wants } from './scope-languages.mjs';
import { arabicFirst } from './site-lines-arabic.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const ARABIC = /[\u0600-\u06FF]/;

const found = (value, what) => {
  const ok = Array.isArray(value) ? value.length && value.every(Boolean)
    : value;
  if (!ok) throw new Error(`site-first-screen: the signed concept gives `
    + `no ${what}`);
  return value;
};

/** The list after `start`; a long one takes several lines. */
const lineOf = (concept, start) => list(concept.layout)
  .filter((l) => l.startsWith(start))
  .map((l) => l.slice(start.length).trim()).join('; ')
  .replaceAll('; + ', ' ').replaceAll('; = ', '');

/** A menu entry's own words, whole; where it leads ("... to the Home
 * row", "... page") is not part of them. */
const menuWords = (m) => m.trim().replace(/\s+(to the\s.*|page)$/, '');

/** The signed English of the first screen; null for a concept that
 * places no live products (no card). Throws on a line it lacks. */
export function englishOfScreen(concept) {
  const products = list(concept?.suite?.live);
  if (products.length === 0) return null;
  const hero = String(concept.heroTreatment ?? '');
  const [headline, headlineAr = ''] = String(concept.headline ?? '')
    .split(' / ').map((s) => s.trim());
  const closing = lineOf(concept, 'Closing:').split(/;\s*/);
  const actions = products.map((p) => closing.find((a) => a.includes(p)));
  return { products, headlineAr,
    headline: found(headline, 'headline'),
    lead: found(concept.message, 'lead'),
    actions: found(actions, 'action for each product'),
    // only a screen with demo data carries the label
    demoLabel: demoLabelOf(hero),
    menu: found(lineOf(concept, 'Menu leads:').split(/;\s*/)
      .map(menuWords).filter(Boolean), 'menu words') };
}

/** The demo label the concept writes: its own words only, never the
 * design notes that follow them. It ends at a quote, a stop or "beside". */
const LABEL = /label ['"“‘]?((?:(?! beside\b)[^.;'"”’\n])+)/;
export const demoLabelOf = (hero) => LABEL.exec(String(hero))?.[1].trim()
  ?? null;

const linesOf = (en) => [
  ...(ARABIC.test(en.headlineAr) ? [] : [{ id: 'headline',
    en: en.headline }]),
  { id: 'lead', en: en.lead },
  ...en.actions.map((a, i) => ({ id: `action-${i + 1}`, en: a })),
  ...(en.demoLabel ? [{ id: 'demo', en: en.demoLabel }] : []),
  ...en.menu.map((m, i) => ({ id: `menu-${i + 1}`, en: m }))];

/** Why the Arabic lines are refused: each sent one must come back. */
const faultsOf = (f, en, sent) => (back) => sent.flatMap(({ id, en: said }) => {
  const ar = String(list(back).find((l) => l.id === id)?.ar ?? '').trim();
  if (!ARABIC.test(ar)) return [`${id}: has no Arabic line`];
  return [...en.products.filter((p) => said.includes(p) && !ar.includes(p))
    .map((p) => `${id}: lost the name ${p}`),
  ...faultLines(copyFaults({ [id]: ar }, f))];
});

const RULES = 'You write Modern Standard Arabic for the first screen of a '
  + 'UAE business website, meaning for meaning, product names kept in '
  + 'Latin letters exactly. No claim the English does not make. Answer '
  + 'one JSON object {"lines":[{"id","ar"}]}, one for each id given.';

async function arabicOf(ctx, f, en) {
  const sent = linesOf(en);
  const faults = faultsOf(f, en, sent);
  const said = await seatRepaired(ctx, { role: 'arabic-editor',
    step: 'first-screen-ar', system: RULES, facts: f,
    task: JSON.stringify(sent) }, (a) => [...faults(a.lines),
    ...pairedFaults(sent, a.lines, f.client)]
    .map((fault) => ({ field: 'lines', fault })));
  return { key: 'first-screen', step: 'first-screen', check: faults,
    lines: sent.map((l) =>
    ({ ...l, ar: said.lines.find((x) => x.id === l.id).ar })) };
}

const fieldOf = (f, en, pageH1, gated) => {
  const ar = Object.fromEntries(gated.map((l) => [l.id, l.ar.trim()]));
  const both = (text, id) => byCode(f, text, ar[id]);
  return { headline: byCode(f, en.headline,
    pageH1 || (ar.headline ?? en.headlineAr)),
  lead: both(en.lead, 'lead'),
  actions: en.actions.map((a, i) => ({ product: en.products[i],
    label: both(a, `action-${i + 1}`) })),
  products: en.products,
  ...(en.demoLabel ? { demoLabel: both(en.demoLabel, 'demo') } : {}),
  menu: en.menu.map((m, i) => both(m, `menu-${i + 1}`)) };
};

/** What each line is, for a writer given no English. */
const whatOf = (f, en) => linesOf(en).map(({ id, en: signed }) => {
  // the names the signed line holds, which the Arabic must hold too
  const names = en.products.filter((p) => signed.includes(p));
  const n = Number(id.split('-')[1]) - 1;
  const product = list(f.products).find((p) => p.name === en.products[n]);
  const what = id.startsWith('action-') ? `the button for ${
    en.products[n]}, of the kind "${product?.label ?? 'contact us'}"`
    : id.startsWith('menu-') ? `the menu word for the ${en.menu[n]} page`
      : { headline: 'the headline of the first screen', lead: 'the lead '
        + 'under the headline: the offer in plain words', demo: 'the label '
        + 'beside a '
        + 'screen that shows fictional demo data' }[id];
  return { id, what, ...(names.length ? { names } : {}) };
});

const FIRST = 'Write the words of the first screen, one for each id, saying '
  + 'what its `what` describes. A line names each product in its `names`, '
  + 'in Latin letters exactly. Answer one JSON object {"lines":[{"id","ar"}]}.';

async function arabicFrom(ctx, f, en) {
  const sent = whatOf(f, en);
  // a button must still name its product, as the signed one does
  const signed = new Map(linesOf(en).map((l) => [l.id, l.en]));
  const check = (lines) => faultsOf(f, en, sent.map(({ id }) =>
    ({ id, en: signed.get(id) })))(lines);
  const { group } = await arabicFirst(ctx, f, { key: 'first-screen',
    step: 'first-screen-first-ar', system: FIRST,
    task: JSON.stringify(sent), linesOf: (a) => list(a.lines),
    faults: check });
  return group;
}

/** The Arabic written but not yet gated, and how to build the field
 * from the gate's answer; undefined for a concept with no first screen.
 * `pageH1`: the home page's Arabic heading, the plural of the signed
 * line: the screen shows the same words. */
export async function firstScreenDraft(ctx, f, concept, pageH1) {
  const en = englishOfScreen(concept);
  if (!en) return undefined;
  const group = !wants(f, 'ar') ? undefined : wants(f, 'en')
    ? await arabicOf(ctx, f, en) : await arabicFrom(ctx, f, en);
  return { group,
    build: (gated = []) => fieldOf(f, en, pageH1, gated) };
}

/** The `firstScreen` field, gated on its own. */
export async function firstScreen(ctx, f, concept, pageH1) {
  const draft = await firstScreenDraft(ctx, f, concept, pageH1);
  if (!draft) return undefined;
  if (!draft.group) return draft.build();
  const { key, lines, check } = draft.group;
  return draft.build(await gateOnce(ctx, key, lines, check));
}

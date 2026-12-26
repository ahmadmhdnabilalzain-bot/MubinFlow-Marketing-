// The facts of a concept card as slots (LEDGER 4yg): no model types a
// fact. Product names, status marks, the brief's actions and the
// client's name are filled in by code from the order's records; a card
// that types one, or a year, a licence number or a web address of the
// order, is refused. Pure: reads the order and its records, no model.
import { CARD_SLOT, cardTypedFacts } from './card-facts.mjs';
import { briefItemsOf } from './brief-coverage.mjs';
import { intakeOf } from './order-context.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const shortOf = (p) => String(p).replace(/^.*? - /, '').trim();
const STATUS = { live: 'Live', next: 'Next', coming: 'Coming soon' };

const ACTION_KEYS = ['primary', 'secondary', 'third'];

/** The button words of an order: what its record says a visitor should
 * do (`order.actions`), else the signed intake's one answer to that
 * question. As many as are on file. No answer at all is refused: no
 * button is ever made up. */
export function actionLabels(order) {
  const said = order?.actions ?? {};
  const main = said.primary ?? intakeOf(order).floor?.action?.value;
  if (!String(main ?? '').trim()) {
    throw new Error(`no action on file for order ${order?.orderId ?? '?'}: `
      + 'the intake answer "action" (what a visitor should do) is missing');
  }
  const out = { primary: String(main).trim() };
  for (const k of ACTION_KEYS.slice(1)) if (said[k]) out[k] = said[k];
  return out;
}

/** The slot table of an order: products in the brief's order (the only
 * numbering `{product:N}` has), their marks, the actions, the name, and
 * the order's own typed facts that no card may carry. */
export function slotTable(order) {
  const suite = suiteRecordOf(order);
  const names = briefItemsOf(order, suite).map(String);
  // a mark only where the client's brief says so of that product
  const mark = (p) => Object.keys(STATUS)
    .filter((k) => list(suite?.[k]).includes(p)).map((k) => STATUS[k])[0]
    ?? null;
  const raw = JSON.stringify(intakeOf(order));
  const facts = [...new Set([
    ...[...raw.matchAll(/Licen[cs]e No\.?\s*(\d{5,})/gi)].map((m) => m[1]),
    ...[...raw.matchAll(/\b([a-z0-9-]+\.ae)\b/gi)].map((m) => m[1]),
    ...[...raw.matchAll(/\u00a9\s*(\d{4})/g)].map((m) => m[1])])];
  // 5bk: a product of our own site carries no readiness mark
  return { products: names.map((name) => ({ name,
    mark: order?.ownSite ? null : mark(name) })),
    actions: actionLabels(order), brand: order?.names?.en ?? '', facts };
}

/** Where a slot points and what it says, one line each: the sheet's
 * list, so a writer sees what `{product:1}` stands for. */
export const slotLines = (t) => [
  ...t.products.map((p, i) => `{product:${i + 1}} = ${p.name}`
    + (p.mark ? `; {status:${i + 1}} = ${p.mark}` : '')),
  `{action:primary} = ${t.actions.primary}`,
  ...(t.actions.secondary
    ? [`{action:secondary} = ${t.actions.secondary}`] : []),
  ...(t.brand ? [`{brand} = ${t.brand}`] : [])];

const FIELDS = ['idea', 'firstScreen', 'headline', 'lead', 'look', 'motion',
  'sectorPattern'];

/** Fills every slot of a text; `missing` names slots the table lacks. */
export function fillSlots(value, t) {
  const missing = [];
  const out = String(value ?? '').replace(CARD_SLOT, (s) => {
    const [, kind, arg] = /^\{(\w+)(?::(\w+))?\}$/.exec(s);
    const n = Number(arg) - 1;
    const v = kind === 'product' ? t.products[n]?.name
      : kind === 'status' ? t.products[n]?.mark
        : kind === 'action' ? t.actions[arg] : t.brand;
    if (!v) missing.push(s);
    return v ?? s;
  });
  return { text: out, missing };
}

/** The card with every slot filled: what the page will say. */
export const fillCard = (card, t) => ({ ...card, ...Object.fromEntries(
  FIELDS.map((f) => [f, fillSlots(card[f], t).text])) });

const SEP = '[\\s\\-\u2013\u2014]*';
/** A name however it is spaced or dashed ("Acme Dental", "Acme-Dental"). */
const spaced = (n) => n.split(/[\s\-\u2013\u2014]+/).filter(Boolean)
  .map(esc).join(SEP);

/** Why a card types a fact or uses a slot the order lacks; [] when
 * every fact is a slot. `at` names the card. */
export function slotFaults(card, t) {
  const at = `card ${card.id ?? '?'}`;
  const out = [];
  const typed = [...t.products.flatMap((p) => [p.name, shortOf(p.name)]
    .filter((n) => n.includes(' ') || n === p.name)), t.brand,
    ...ACTION_KEYS.map((k) => t.actions[k]),
    // with no mark on the order, "live" is an ordinary word (5bk)
    ...(t.products.some((p) => p.mark) ? Object.values(STATUS) : []),
    ...t.facts]
    .filter(Boolean);
  for (const f of FIELDS) {
    const v = String(card[f] ?? '');
    const bare = v.replace(CARD_SLOT, '');
    for (const w of cardTypedFacts(v)) out.push(`${at}: ${f} types ${w}; `
      + 'facts are slots, set by code (4yg)');
    for (const n of typed) {
      if (new RegExp(`(?<![\\w-])${spaced(n)}(?![\\w-])`, STATUS.live === n
        || STATUS.next === n || STATUS.coming === n ? '' : 'i')
        .test(bare)) {
        out.push(`${at}: ${f} types "${n}"; write the slot instead `
          + '({product:N}, {status:N}, {action:primary}) (4yg)');
      }
    }
    if (/[{}]/.test(bare)) out.push(`${at}: ${f} has braces that are no `
      + 'slot; they would be printed as typed (4yg)');
    for (const m of fillSlots(v, t).missing) {
      out.push(`${at}: ${f} uses ${m}, which this order has no value for`);
    }
  }
  return [...new Set(out)];
}

// The "Menu leads:" and "Closing:" lines of a card concept's layout,
// which the website copy is made from (site-first-screen.mjs). Code
// writes them from the signed brief, the pick and the intake, never a
// model. One line holds at most 80 characters, so a list takes several.
import fs from 'node:fs';
import { cardPickOf } from './card-pick.mjs';
import { briefPages, productsOf } from './site-source.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const MENU = 'Menu leads:';
const CLOSING = 'Closing:';
const LINE_MAX = 80;

/** The product's own signed action with its name, or the intake's one
 * action; null when nothing states one. */
function actionOf(p, floorAction) {
  const label = p.label || floorAction;
  if (!label) return null;
  if (label.includes(p.name)) return label;
  return p.kind === 'app' ? `${label} ${p.name}` : `${label}: ${p.name}`;
}

function linesOf(start, items) {
  const out = [];
  for (const item of items) {
    const next = `${out.at(-1)}; ${item}`;
    if (out.length && next.length <= LINE_MAX) out[out.length - 1] = next;
    else out.push(`${start} ${item}`);
  }
  const long = out.find((l) => l.length > LINE_MAX);
  if (long) throw new Error(`card layout: too long for one line: ${long}`);
  return out;
}

export function cardLines({ brief, deliverables, products, menu,
  floorAction }) {
  const words = list(menu).length ? menu
    : briefPages(brief).map((p) => p.name);
  const actions = productsOf(brief, products, deliverables)
    .map((p) => actionOf(p, floorAction)).filter(Boolean);
  return [...linesOf(MENU, words.length ? words : ['Home']),
    ...linesOf(CLOSING, actions)];
}

const readJson = (f) => {
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch {
    return {};
  }
};

const briefOf = (order) => {
  const record = list(order.records).findLast((r) => r.artifact
    === 'client-brief' && r.files?.[0]);
  return (record ? readJson(record.files[0]).body : null) ?? {};
};

/** The lines of an order's card concept, from what it holds on file. */
export function orderCardLines(order) {
  const intake = order.intake?.file ? readJson(order.intake.file) : {};
  return cardLines({ brief: briefOf(order),
    deliverables: list(intake.deliverables?.list),
    products: list(suiteRecordOf(order)?.live),
    menu: list(cardPickOf(order)?.fixes?.menu),
    floorAction: intake.floor?.action?.value });
}

const ours = (l) => l.startsWith(MENU) || l.startsWith(CLOSING);

/** A layout with our lines in place of any others, before the footer. */
export function withCardLines(layout, lines) {
  const kept = list(layout).filter((l) => !ours(String(l)));
  const at = kept.findIndex((l) => String(l).startsWith('Footer'));
  const cut = at < 0 ? kept.length : at;
  return [...kept.slice(0, cut), ...lines, ...kept.slice(cut)];
}

const DENIED = /\b(no|not|without)\b[^.;,]{0,20}demo data/i;

/** Whether a screen of this order holds demo data: a registered screen
 * says so, or the signed brief's inventory says it of the screenshots. */
export function demoScreens(order, brief) {
  if (list(order.screenAssets).some((a) => a.demo === true)) return true;
  return list(brief?.brandAndAssets?.inventoryResultPerAsset).some((a) =>
    /screenshot|screen/i.test(a.asset) && /demo data/i.test(a.finding)
    && !DENIED.test(a.finding));
}

/** The two words of the first screen, as every whole page states them
 * (concept-expand's rules): the Live mark only when the signed record
 * has a live product (4qa), the label only for screens with demo data;
 * each added only when the card says nothing. */
const WORDS = [['live', /\w+ mark\b/, 'A Live mark on each live product.'],
  ['demo', /label .+? beside/, 'The label Example: demo with fictional '
    + 'data beside demo screens.']];
const HERO_MAX = 400;

export function withCardWords(hero, has) {
  const text = String(hero ?? '');
  const add = WORDS.filter(([k, re]) => has[k] && !re.test(text))
    .map(([, , w]) => w);
  if (!add.length) return text;
  const tail = ` ${add.join(' ')}`;
  return `${text.slice(0, HERO_MAX - tail.length).trim()}${tail}`;
}

/** What an order holds that the two words speak of. */
export const orderWords = (order) => ({
  live: list(suiteRecordOf(order)?.live).length > 0,
  demo: demoScreens(order, briefOf(order)) });

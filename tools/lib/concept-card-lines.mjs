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

/** An item too long for one line is carried on: `+ ` follows a space,
 * `= ` follows a cut inside one very long word (site-first-screen joins
 * them again). No client's words are too long (4za). */
function wrapped(start, item) {
  const out = [];
  let rest = item;
  let mark = '';
  for (;;) {
    const room = LINE_MAX - `${start} ${mark}`.length;
    if (rest.length <= room) return [...out, `${start} ${mark}${rest}`];
    const at = rest.lastIndexOf(' ', room);
    out.push(`${start} ${mark}${rest.slice(0, at > 0 ? at : room)}`);
    mark = at > 0 ? '+ ' : '= ';
    rest = rest.slice(at > 0 ? at + 1 : room);
  }
}

function linesOf(start, items) {
  const out = [];
  for (const item of items) {
    const next = `${out.at(-1)}; ${item}`;
    if (out.length && next.length <= LINE_MAX) out[out.length - 1] = next;
    else out.push(...wrapped(start, item));
  }
  return out;
}

export function cardLines({ brief, deliverables, products, menu,
  floorAction, order }) {
  const words = list(menu).length ? menu
    : briefPages(brief).map((p) => p.name);
  // the order's amendments name a later product's own action
  const actions = productsOf(brief, products, deliverables, order)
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
  return cardLines({ order, brief: briefOf(order),
    deliverables: list(intake.deliverables?.list),
    products: list(suiteRecordOf(order)?.live),
    menu: list(cardPickOf(order)?.fixes?.menu),
    floorAction: intake.floor?.action?.value });
}

const ours = (l) => l.startsWith(MENU) || l.startsWith(CLOSING);

/** A layout whose closing lines also carry the actions of `names`, taken
 * from the order's own lines; every line already there stays as it is. */
export function withAddedActions(layout, lines, names) {
  const own = lines.filter((l) => l.startsWith(CLOSING))
    .map((l) => l.slice(CLOSING.length).trim()).join('; ')
    .replaceAll('; + ', ' ').replaceAll('; = ', '').split(/;\s*/);
  const added = names.map((n) => own.find((a) => a.includes(n)))
    .filter(Boolean);
  const at = list(layout).findLastIndex((l) => String(l)
    .startsWith(CLOSING));
  return at < 0 || !added.length ? layout
    : [...layout.slice(0, at + 1), ...linesOf(CLOSING, added),
      ...layout.slice(at + 1)];
}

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

// the label's own words, and the phrase that hangs it on the page
const LABEL = 'Example:?\\s*demo with fictional data';
const QUOTED = `["“]?${LABEL}["”]?`;
const PHRASE = new RegExp(`\\s*(?:\\(\\s*${QUOTED}\\s*\\)|,?\\s*(?:with|`
  + 'carrying|and|under)\\s+(?:the|a)\\s+(?:small\\s+)?(?:label|tag)\\s+'
  + `${QUOTED}(?:\\s+beside[^.;,]*)?)`, 'gi');
const SPEAKS = /demo with fictional|fictional data|demo (data|label|tag)/i;

/** The text with no demo label: the phrase is taken out of its sentence;
 * a sentence that is about the label goes whole. */
export function withoutDemoLabel(value) {
  return String(value ?? '').replace(PHRASE, '')
    .split(/(?<=[.!?])\s+/)
    .filter((s) => !SPEAKS.test(s)).join(' ').trim();
}

const PLAIN = ['lookAndFeel', 'motion', 'productAndWork', 'pagePicture'];

/** Every other text a card or its concept shows, without the label. */
export function noDemoLabel(c) {
  for (const k of PLAIN) {
    if (typeof c[k] === 'string') c[k] = withoutDemoLabel(c[k]);
  }
  if (Array.isArray(c.layout)) {
    c.layout = c.layout.map((l) => String(l)
      .replace(new RegExp(`[,;]?\\s*["“]?${LABEL}["”]?`, 'gi'), ''));
  }
  return c;
}

export function withCardWords(hero, has) {
  const text = has.demo ? String(hero ?? '') : withoutDemoLabel(hero);
  const add = WORDS.filter(([k, re]) => has[k] && !re.test(text))
    .map(([, , w]) => w);
  if (!add.length) return text;
  const tail = ` ${add.join(' ')}`;
  return `${text.slice(0, HERO_MAX - tail.length).trim()}${tail}`;
}

const CARD_TEXT = ['idea', 'firstScreen', 'headline', 'lead', 'look',
  'motion'];

/** The writers' cards as the order may show them (before the gates, the
 * reader, the pictures and the client). */
export function cardsForOrder(order, cards) {
  if (orderWords(order).demo) return cards;
  return cards.map((c) => ({ ...c, ...Object.fromEntries(CARD_TEXT
    .filter((k) => typeof c[k] === 'string')
    .map((k) => [k, withoutDemoLabel(c[k])])) }));
}

/** What an order holds that the two words speak of. */
export const orderWords = (order) => ({
  live: list(suiteRecordOf(order)?.live).length > 0,
  demo: demoScreens(order, briefOf(order)) });

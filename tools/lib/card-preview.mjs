// The card preview (LEDGER 4yg, 4yh): what one concept card sends to
// Nano Banana and what its picture is held to. Code builds the prompt
// from the card's own fields; the references are the client's wordmark
// and the real screens the card names; the facts come from the order's
// records. Pure but for reading those records.
import fs from 'node:fs';
import path from 'node:path';
import { ownRecord } from './own-record.mjs';
import { rivalNames } from './concept-rivals.mjs';
import { slotTable } from './concept-slots.mjs';
import { liveOnly } from './live-only.mjs';
import { wordmarkFile } from './preview-image.mjs';
import { screenFile, screenNames } from './preview-screens.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';
import { paperPath } from './paper.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const SCREEN_IDS = ['broker-home', 'broker-insurance',
  'client-claims', 'client-cover', 'client-home', 'company-fleet',
  'company-medical', 'company-overview'];
const MARKS = { ink: 'mubinflow-wordmark-ink.svg',
  paper: 'mubinflow-wordmark-paper.svg' };

/** The quoted footer lines of the signed deliverables. */
function footerOf(intake) {
  const line = list(intake.deliverables?.list)
    .find((l) => /^footer:/i.test(l)) ?? '';
  return [...line.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

/** The facts of the order's records the picture is held to. */
export function cardFacts(order) {
  const file = order.intake?.file;
  const intake = file ? ownRecord(paperPath(order, file)) : {};
  // named by the order and gone: never "no footer, nothing to hold to"
  if (!intake) throw new Error(`the intake ${file} cannot be read: gone`);
  const t = slotTable(order);
  // 5bk: a product with no mark sends none to the picture
  return { brand: t.brand || order?.client,
    products: t.products.map((p) => p.name),
    marks: [...new Set(t.products.map((p) => p.mark).filter(Boolean))],
    actions: [t.actions.primary, t.actions.secondary,
      t.actions.third].filter(Boolean),
    footer: footerOf(intake), rivals: rivalNames(order), brand: t.brand,
    liveOnly: liveOnly(suiteRecordOf(order)),
    domains: t.facts.filter((x) => x.includes('.')) };
}

/** Every screen the order has on file: ours (for our own order only,
 * never a client's), those registered on the order and the intake's
 * pictures that are no brand mark. */
export function knownScreenIds(order, opts = {}) {
  return [...new Set([...ownMarks(order) ? SCREEN_IDS : [],
    ...screenNames(order), ...givenScreens(opts['screens-dir'])])];
}

/** The pictures of the folder the caller gives as this order's screens. */
const givenScreens = (dir) => (dir && fs.existsSync(dir)
  ? fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)
    && !/wordmark|logo|favicon|app-icon/i.test(f))
    .map((f) => f.slice(0, f.lastIndexOf('.'))) : []);

/** The words that name a screen; the generic ones name none. */
const PROMISE = new RegExp('\\breal\\s+((?:[a-z-]+\\s+){0,4}?(?:screens?|'
  + 'dashboard|calendar|timeline|approvals|results|renewals|claims|quotes))'
  + '\\b', 'g');
const GENERIC = /^(real|app|product|screens?|and|the|its|own)$/;

/** Every "real ... screen" the first screen promises: its words. */
const promisesOf = (card) => [...String(card.firstScreen ?? '')
  .toLowerCase().matchAll(PROMISE)].map((m) => m[1].split(/[\s-]+/)
  .filter((w) => !GENERIC.test(w))).filter((w) => w.length > 0);

/** The ids a promise can mean: all of an id's words but its first are
 * in it, and the first too when two ids would else both answer. */
function meant(words, ids) {
  const said = new Set(words);
  const tail = (id) => id.split('-').slice(1);
  const hit = ids.filter((id) => tail(id).length > 0
    && tail(id).every((w) => said.has(w)));
  const own = hit.filter((id) => said.has(id.split('-')[0]));
  return own.length ? own : hit.length === 1 ? hit : [];
}

/** The screen ids a card names in words ("company fleet", "the real
 * content calendar"). */
export function screenIdsOf(card, order, opts) {
  const text = String(card.firstScreen ?? '').toLowerCase();
  const ids = knownScreenIds(order, opts);
  const full = ids.filter((id) => text.includes(id.replace(/-/g, ' ')));
  const promised = promisesOf(card).flatMap((w) => meant(w, ids));
  return ids.filter((id) => full.includes(id) || promised.includes(id));
}

/** The real screens a card promises and no file of the order answers. */
export function unmetScreens(card, order, opts) {
  const ids = knownScreenIds(order, opts);
  return promisesOf(card).filter((w) => meant(w, ids).length === 0
    && !ids.some((id) => w.join(' ').includes(id.replace(/-/g, ' '))))
    .map((w) => w.join(' '));
}

const luma = (hex) => [0, 2, 4].reduce((a, i, n) => a + parseInt(
  hex.slice(i, i + 2), 16) * [0.21, 0.72, 0.07][n], 0) / 255;

/** The wordmark that shows on the card's ground: the headline's. */
export function markNameOf(card) {
  const m = /#[0-9a-f]{6} on #([0-9a-f]{6})/i.exec(card.look ?? '');
  return m && luma(m[1]) < 0.4 ? MARKS.paper : MARKS.ink;
}

/** True when the order's kept logo is our own two-ground wordmark. */
const ownMarks = (order) => [order?.brand?.logo?.file].flat()
  .some((f) => String(f ?? '').includes('mubinflow-wordmark'));

// Our own site is a family: each product shows a real screen of its own,
// the card's where it names one, else this one.
const FAMILY = [['broker-home', /^(broker|client|company)-/],
  ['marketing-approvals', /^marketing-/],
  ['projects-project-home', /^projects-/]];

/** The card's ids and, for a product with none, its screen if on file. */
const withFamily = (ids, order, opts) => [...ids, ...FAMILY.filter(([id,
  of]) => !ids.some((x) => of.test(x)) && screenFile(id, order, opts))
  .map(([id]) => id)];

/** The references and why the card has none of them. */
export function cardRefs(card, order, opts = {}) {
  const reasons = [];
  const logo = markNameOf(card);
  const wmFile = wordmarkFile(order, opts, { logo })
    ?? (ownMarks(order) ? undefined : wordmarkFile(order, opts));
  if (!wmFile) reasons.push(`no wordmark file ${logo} (--brand-dir)`);
  // an order with no screens on file is never asked for one
  const onFile = knownScreenIds(order, opts).some((id) => screenFile(id, order,
    opts));
  const named = onFile || ownMarks(order) ? screenIdsOf(card, order, opts) : [];
  // the screens chosen on record come first (screen-choice)
  // one view a product in a still picture: the first chosen
  const chosen = opts.choice?.products.map((r) => r.files[0]);
  const ids = chosen ? chosen.map((f) => f.id)
    : ownMarks(order) && named.length > 0
      ? withFamily(named, order, opts) : named;
  if (ids.length === 0 && (onFile || ownMarks(order))) {
    reasons.push('the card names no real screen');
  }
  const screens = ids.map((id) => ({ id,
    file: chosen?.find((f) => f.id === id)?.file
      ?? screenFile(id, order, opts) }));
  const lost = screens.filter((s) => !s.file).map((s) => s.id);
  if (lost.length > 0) reasons.push(`no file for the screen ${
    lost.join(', ')} (--screens-dir)`);
  reasons.push(...(chosen ? [] : unmetScreens(card, order, opts))
    .map((w) => `the card promises `
    + `the real ${w}, and no screen file answers it (4yh)`));
  return { reasons, wmFile, screens };
}

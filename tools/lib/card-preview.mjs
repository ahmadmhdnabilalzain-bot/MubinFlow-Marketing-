// The card preview (LEDGER 4yg, 4yh): what one concept card sends to
// Nano Banana and what its picture is held to. Code builds the prompt
// from the card's own fields; the references are the client's wordmark
// and the real screens the card names; the facts come from the order's
// records. Pure but for reading those records.
import fs from 'node:fs';
import path from 'node:path';
import { rivalNames } from './concept-rivals.mjs';
import { slotTable } from './concept-slots.mjs';
import { liveOnly } from './live-only.mjs';
import { keptLogos, wordmarkFile } from './preview-image.mjs';
import { screenAssetsOf, screenFile, screenNames }
  from './preview-screens.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const readJson = (f) => {
  try { return JSON.parse(fs.readFileSync(path.resolve(f), 'utf8')); }
  catch { return {}; }
};

/** The quoted footer lines of the signed deliverables. */
function footerOf(intake) {
  const line = list(intake.deliverables?.list)
    .find((l) => /^footer:/i.test(l)) ?? '';
  return [...line.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

/** The facts of the order's records the picture is held to. */
export function cardFacts(order) {
  const file = order.intake?.file;
  const intake = file ? readJson(file) : {};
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

/** Every screen the order has on file: those registered on the order,
 * the intake's pictures that are no brand mark and the given folder's. */
export function knownScreenIds(order, opts = {}) {
  return [...new Set([...screenNames(order),
    ...givenScreens(opts['screens-dir'])])];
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

/** The wordmark that shows on the card's ground, the headline's: of the
 * order's kept logo files the one named for that ground, else the first. */
export function markNameOf(card, order) {
  const m = /#[0-9a-f]{6} on #([0-9a-f]{6})/i.exec(card.look ?? '');
  const want = m && luma(m[1]) < 0.4 ? 'paper' : 'ink';
  const names = keptLogos(order).map((f) => path.basename(f));
  return names.find((n) => n.includes(want)) ?? names[0];
}

// Our own site is a family: each product shows a real screen of its own,
// the card's where it names one, else its first on file.
function withFamily(ids, order, opts) {
  const assets = screenAssetsOf(order);
  const shown = new Set(ids.map((id) => assets.find((a) => a.id === id)
    ?.product));
  const more = assets.filter((a) => {
    if (shown.has(a.product) || !screenFile(a.id, order, opts)) return false;
    shown.add(a.product);
    return true;
  });
  return [...ids, ...more.map((a) => a.id)];
}

/** The references and why the card has none of them. */
export function cardRefs(card, order, opts = {}) {
  const reasons = [];
  const logo = markNameOf(card, order);
  const own = order?.ownSite === true;
  const wmFile = wordmarkFile(order, opts, { logo })
    ?? (own ? undefined : wordmarkFile(order, opts));
  if (!wmFile) {
    reasons.push(`no wordmark file ${logo ?? 'on record'} (--brand-dir)`);
  }
  // an order with no screens on file is never asked for one
  const onFile = knownScreenIds(order, opts).some((id) => screenFile(id, order,
    opts));
  const named = onFile || own ? screenIdsOf(card, order, opts) : [];
  // the screens chosen on record come first (screen-choice)
  // one view a product in a still picture: the first chosen
  const chosen = opts.choice?.products.map((r) => r.files[0]);
  const ids = chosen ? chosen.map((f) => f.id)
    : own && named.length > 0
      ? withFamily(named, order, opts) : named;
  if (ids.length === 0 && (onFile || own)) {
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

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
import { wordmarkFile } from './preview-image.mjs';
import { screenFile, screenNames } from './preview-screens.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const SCREEN_IDS = ['broker-home', 'broker-insurance',
  'client-claims', 'client-cover', 'client-home', 'company-fleet',
  'company-medical', 'company-overview'];
const MARKS = { ink: 'mubinflow-wordmark-ink.svg',
  paper: 'mubinflow-wordmark-paper.svg' };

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

/** Every screen the order has on file: the known ids, those registered
 * on the order and the intake's pictures that are no brand mark. */
export function knownScreenIds(order) {
  return [...new Set([...SCREEN_IDS, ...screenNames(order)])];
}

/** The screen ids a card names in words ("company fleet"). */
export function screenIdsOf(card, order) {
  const text = String(card.firstScreen ?? '').toLowerCase();
  return knownScreenIds(order).filter((id) => text.includes(
    id.replace(/-/g, ' ')));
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

/** The references and why the card has none of them. */
export function cardRefs(card, order, opts = {}) {
  const reasons = [];
  const logo = markNameOf(card);
  const wmFile = wordmarkFile(order, opts, { logo })
    ?? (ownMarks(order) ? undefined : wordmarkFile(order, opts));
  if (!wmFile) reasons.push(`no wordmark file ${logo} (--brand-dir)`);
  // an order with no screens on file is never asked for one
  const onFile = knownScreenIds(order).some((id) => screenFile(id, order,
    opts));
  const ids = onFile || ownMarks(order) ? screenIdsOf(card, order) : [];
  if (ids.length === 0 && (onFile || ownMarks(order))) {
    reasons.push('the card names no real screen');
  }
  const screens = ids.map((id) => ({ id,
    file: screenFile(id, order, opts) }));
  const lost = screens.filter((s) => !s.file).map((s) => s.id);
  if (lost.length > 0) reasons.push(`no file for the screen ${
    lost.join(', ')} (--screens-dir)`);
  return { reasons, wmFile, screens };
}

/** Drops the sentences that speak of Arabic type: no Arabic is drawn
 * in the picture (LEDGER 4qg). */
const noArabic = (s) => String(s ?? '')
  .replace(/,?\s*(?:with\s+)?IBM Plex Sans Arabic[^.,]*/gi, '')
  .split(/(?<=\.)\s+/).filter((x) => !/arabic/i.test(x)).join(' ');

/** The lettering the picture carries, one line each. No footer: a first
 * screen is header and hero (4qj); the reader still holds any licence or
 * year that is drawn to the records. */
const lettering = (card, f) => [
  `Headline: "${card.headline}"`, `Lead: "${card.lead}"`,
  ...(f.products.length ? [`Product names: ${f.products.map((p) => `"${p}"`)
    .join(' and ')}`] : []),
  ...(f.marks.length ? [`Status marks: ${f.marks.map((m) => `"${m}"`)
    .join(', ')}`] : []),
  `Actions (buttons): ${f.actions.map((a) => `"${a}"`).join(' and ')}`];

/** The image prompt of one card; `fix`: the last picture's faults. */
export function cardPrompt(card, facts, screenIds, fix = []) {
  return ['Design one finished first screen of a premium company '
    + 'website: a single desktop shot, 16:9, scene, layout and text '
    + 'designed together. No browser chrome, no footer.',
  'Drawings, plans and papers carry no lettering, labels or figures: '
    + 'lines only.',
  `The first screen: ${card.firstScreen}`,
  `Look: ${noArabic(card.look)}`,
  `Motion, shown as one still moment: ${noArabic(card.motion)}`,
  'Draw only this lettering, in English, spelled exactly, each once:',
  ...lettering(card, facts),
  'Reference 1 is the official wordmark: place it exactly as supplied, '
    + 'never redrawn.',
  ...(screenIds.length ? [`References 2 to ${screenIds.length + 1} are the `
    + `real app screens (${screenIds.join(', ')}): place each as supplied, `
    + 'never redrawn or relabelled.'] : []),
  'Colour codes and font names are instructions, never written. No other '
    + 'words, logos or company names, no prices, no Arabic lettering.',
  ...(fix.length ? ['The last picture was wrong. Correct exactly these '
    + `faults: ${fix.join('; ')}.`] : [])].join('\n');
}

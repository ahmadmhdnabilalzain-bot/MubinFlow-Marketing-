// The concept sheet (LEDGER 4yg): the one page the idea step reads, and
// nothing else. Built by code from the order's signed records: who the
// client is, the offer as slots, the audience, what the first screen
// must do, the kept brand, the real assets on file, the sector patterns
// with what a visitor expects first, the client's taste words, and at
// most ten hard limits printed from the card gates, never by hand.
// Past rejections would enter as one positive line each; none are
// written here. Pure: reads the order and its records, asks no model.
import fs from 'node:fs';
import path from 'node:path';
import { briefItemsOf } from './brief-coverage.mjs';
import { CARD_ART, CARD_GATES } from './gate-rules-card.mjs';
import { gateLines } from './gate-rules.mjs';
import { slotLines, slotTable } from './concept-slots.mjs';
import { intakeOf } from './order-context.mjs';
import { usableUploads } from './client-pictures.mjs';
import { liveOnlyFaults } from './live-only.mjs';
import { rivalsOf } from './concept-rivals.mjs';
import { withInkAndGround } from './brand-pair.mjs';
import { brandKept } from './brand-source.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';
import { paperPath } from './paper.mjs';

/** The sheet is at most this many bytes, and so is its test. */
export const SHEET_MAX_BYTES = 8 * 1024;
/** The gates the sheet prints as limits (the rest stay out of the
 * writer's sight: a ban named keeps the thing in view). */
export const SHEET_GATES = ['card-facts', 'card-ai-word', 'card-ambition',
  'card-sector-pattern', 'card-live-only', 'card-coverage',
  'card-whole-offer', 'card-design', 'card-copy'];

/** What a visitor of each known pattern expects to see first. */
export const PATTERN_EXPECT = {
  'suite-first': 'the whole family of products at once, each with its '
    + 'own mark and action',
  'industry-led': 'the sectors served, each named, before any feature',
  'product-catalogue': 'a list or grid of products, each a card with a '
    + 'screen and an action',
  'proof-wall': 'evidence first: real screens and made work, as made',
  'authority-badge': 'who stands behind it and why to trust it, said '
    + 'plainly',
  'ai-front-door': 'a smart, assistant-style entry: ask for what you '
    + 'need or choose it',
};

const list = (v) => (Array.isArray(v) ? v : []);
const text = (v) => (typeof v === 'string' ? v : '');
const read = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); }
  catch { return {}; } };

/** The signed brief's words the sheet uses, from the filed client brief
 * when the order has one, else the signed intake: { business,
 * audience, goal, why, taste }. */
export function briefWords(order) {
  const rec = list(order?.records).find((r) => r.artifact
    === 'client-brief' && r.files?.[0]);
  const body = rec ? read(paperPath(order, rec.files[0])).body ?? {} : {};
  const b = intakeOf(order).brief ?? {};
  const first = (...c) => c.map(text).find((s) => s.trim()) ?? '';
  return {
    business: first(body.snapshot?.business, b.Business),
    audience: first(body.customers?.idealCustomerWho, b.Audience),
    goal: first(b['Conversion goal'], body.businessGoal?.primary),
    why: first(b['Why us']),
    taste: first(b.Taste, ...list(order?.brand?.tone).map((t) => t.note)),
  };
}

/** The amendments override the signed brief body, field by field, the
 * later one winning: a change that defines the brand sets the business
 * line, "Customers:" the audience, "Actions:" the actions. "Actions: X"
 * with a `to` sets one product's action and keeps the others'. */
export function amendedWords(order, w) {
  const out = { ...w };
  for (const a of list(order?.amendments)) {
    for (const c of list(a.changes)) {
      if (c.kind !== 'service' || c.action !== 'change') continue;
      if (/brand definition/i.test(c.name) && c.to) {
        out.business = c.to; out.defined = true;
      } else if (/^Customers\b/i.test(c.name)) {
        out.audience = c.name.replace(/^Customers:\s*/i, '')
          .split(';')[0];
      } else if (/^Actions\b/i.test(c.name)) {
        const said = c.name.replace(/^Actions:\s*/i, '');
        out.actions = c.to ? [out.actions, `${said}: ${c.to}`]
          .filter(Boolean).join('; ') : said;
      }
    }
  }
  return out;
}

/** The sentences of `s` the live-only rule allows, product names
 * replaced by their slots, web addresses dropped. */
export function clean(s, order, t) {
  const suite = suiteRecordOf(order);
  let out = String(s ?? '').replace(/\s*\((?:[^()]*\b)?Amendments?\b[^()]*\)/gi,
    '').replace(/\b[a-z0-9-]+\.(?:co|com|ae|so|agency)\b/gi, '')
    .replace(/References[\s,]*\(/, 'Reference style (').replace(/\s+/g, ' ');
  t.products.forEach((p, i) => {
    out = out.split(p.name).join(`{product:${i + 1}}`);
  });
  const ok = out.split(/(?<=[.;!?])\s+/).filter((x) => liveOnlyFaults(
    { id: 'x', t: x }, suite).length === 0
    && !/coming soon|roadmap|\+\s*\d+\s+more/i.test(
      suite && !list(suite.coming).length ? x : ''));
  return ok.join(' ').replace(/\s+([,.;])/g, '$1').trim();
}

/** The real files on file: marks, and product screens by name. */
export function assetLines(order) {
  const names = [...new Set(usableUploads(intakeOf(order).uploads).map((u) =>
    String(u.name)))];
  const mark = /wordmark|logo|favicon|app-icon/i;
  const marks = names.filter((n) => mark.test(n));
  const filed = list(order.screenAssets).map((a) => path.basename(a.file));
  const shots = [...new Set([...names, ...filed])].filter((n) =>
    /\.(png|jpe?g|webp)$/i.test(n) && !mark.test(n))
    .map((n) => n.replace(/\.\w+$/, '').replace(/[-_]+/g, ' '))
    .filter((n, i, all) => all.indexOf(n) === i);
  return [marks.length ? `Brand marks on file: ${marks.length} (wordmark `
    + 'in ink and paper, icons); code places them, never draw one.'
    : 'No logo on file.',
  shots.length ? `Real product screens on file (${shots.length}): ${
    shots.join('; ')}. A first screen may show them; never draw a screen.`
    : 'No product screens on file: the hero is made work or '
      + 'photographs.'];
}

/** The hard limits: the card gates' own lines, every one. */
export function limitLines(order, t) {
  const ctx = { order, artifact: CARD_ART, table: t };
  return CARD_GATES.filter((g) => SHEET_GATES.includes(g.id))
    .map((g) => gateLines(g, ctx));
}

const FORMAT = ['Write four cards. Each has exactly seven fields, about '
  + '150 words in all:',
'- idea: a name and the angle, one line',
'- firstScreen: what a visitor sees in three seconds, naming which '
  + 'real asset is in view and where',
'- headline, lead: the words on the first screen',
'- look: colour roles from the kept palette as `#RRGGBB on #RRGGBB`, '
  + 'type, material',
'- motion: the four moments of the opening, as asked below',
'- sectorPattern: one pattern name from the list, a colon, why it fits'];

/** The rivals section: one line each, dated; empty when none. */
const rivalSection = (rv) => (rv.rivals.length === 0 ? [] : [
  `## Rivals the buyer also sees (read on their home pages, ${rv.readOn})`,
  ...rv.rivals.map((r) => `- ${r.name}: ${r.line}`),
  'Look at them for the general outlook only: what they show first and '
    + 'how a visitor finds the products (4yj, 4yk). Do not follow them: '
    + 'our standard is far higher, with 3D, motion graphics and advanced '
    + 'design. Never copy them, never name them on the page.', '']);

/** The business line; a product an older brand definition does not
 * name (added later, 5bi) is told in the signed brief's own words. */
function businessLine(order, t) {
  const brief = briefWords(order);
  const w = amendedWords(order, brief);
  const untold = t.products.filter((p) => !w.business.includes(p.name));
  const told = String(brief.business).split(/(?<=[.;])\s+/).filter((s) =>
    untold.some((p) => s.includes(p.name)));
  return clean([w.business, ...told].join(' '), order, t);
}

/** The sheet of an order: { text, bytes }. */
export function conceptSheet(order) {
  const t = slotTable(order);
  const w = amendedWords(order, briefWords(order));
  const rv = rivalsOf(order);
  const kept = brandKept(order);
  const names = list(order?.sectorPatterns?.names);
  const sec = (h, ...lines) => [`## ${h}`, ...lines.filter(Boolean), ''];
  const lines = [`# Concept sheet: ${t.brand || order?.client || 'client'}`,
    '', 'You write short concept cards for the first screen of a '
    + 'website. Nothing else is asked of you.', '',
  ...sec('The business', businessLine(order, t),
    order?.sector ? `Sector: ${order.sector}.` : ''),
  ...sec('The offer: every card carries every product, by slot',
    ...slotLines(t), `${briefItemsOf(order, suiteRecordOf(order)).length}`
    + ' products in all. Write the slot, never the name.'),
  ...sec('The audience', clean(w.audience, order, t)),
  ...sec('The first screen must', 'Show the product itself as the hero '
    + 'and the whole offer at once, and lead to the actions above.',
  clean(w.actions || w.why, order, t)),
  ...sec('Kept brand', kept ? `Colours: ${withInkAndGround(kept.colours)
    .map((c) => `#${c}`).join(', ')}. Use only these.` : 'No kept colours.',
  'Fonts are chosen by us.'),
  ...sec('Real assets on file', ...assetLines(order)),
  ...sec('Sector patterns (a visitor expects to see first)',
    ...names.map((n) => `- ${n}: ${PATTERN_EXPECT[n] ?? 'as named'}`)),
  ...rivalSection(rv),
  ...sec('The client\'s taste', clean(w.taste, order, t),
    ...rv.craft.map((c) => `Craft benchmark: ${c.name}. ${c.note}`)),
  ...sec('Limits (checked by code on every card)', ...limitLines(order, t)),
  ...sec('Card format', ...FORMAT)];
  const out = lines.join('\n').trimEnd();
  return { text: out, bytes: Buffer.byteLength(out) };
}

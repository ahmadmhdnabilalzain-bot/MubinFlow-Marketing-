// The kit of a chosen logo route (LEDGER 4rs): the route becomes the
// brand kit's identity (its mark as filled shapes, its palette, the
// trade name in English and Arabic), and the business kit builds cards,
// email signatures, vcards and the rest from the client's signed data
// sheet in both languages, with every one of its own checks; to these
// the stamps are added. Nothing is paid for here.
import fs from 'node:fs';
import './logo-tsx.mjs';
import { colourRows, colourSheet, kitInks, markColours, markShapes } from
  './logo-pantone.mjs';
import { stampFiles } from './logo-stamp.mjs';
import { extraFiles } from './logo-extras.mjs';
import { deliveryFiles } from './logo-kit-files.mjs';
import { cardBansGate, surfaceBansGate } from './card-bans.mjs';
import { languagesOf } from './social-languages.mjs';
import { letteringGap, namesOf } from './lettering-route.mjs';

const BKK = await import(new URL(
  '../../packages/brand-kit/src/index.ts', import.meta.url).href);
const KIT = await import(new URL(
  '../../packages/business-kit/src/index.ts', import.meta.url).href);
export const { KitRefused } = KIT;

/** Smallest sizes a mark may be used at, tried in turn: a fine mark is
 * declared for larger sizes only, as a designer would. */
export const MIN_SIZES = [[24, 96], [32, 128], [48, 160], [64, 200],
  [96, 280], [128, 400]];

/** The identity with the smallest minimum size that passes the brand
 * kit's own gates; null when no size does. */
export function fitIdentity(route, sheet) {
  for (const [iconPx, screenPx] of MIN_SIZES) {
    const id = identityOf(route, sheet);
    id.minSize = { printMm: 20 + (iconPx - 24) / 4, screenPx, iconPx };
    try { BKK.buildKit(BKK.parseIdentity(id)); return id; } catch { /* next */ }
  }
  return null;
}

const norm = (h) => h.toLowerCase();


export { kitInks };

export function identityOf(route, sheet) {
  const p = kitInks(route.palette);
  const roles = [['primary', p.primary, 'primary'],
    ['secondary', p.secondary, 'secondary'], ['accent', p.accent, 'accent'],
    ['ink', p.ink, 'neutral'], ['paper', p.ground, 'neutral']];
  const palette = [], idOf = {};
  for (const [id, hex, role] of roles) {
    if (idOf[norm(hex)]) continue;
    idOf[norm(hex)] = id;
    palette.push({ id, name: id, hex: norm(hex), role });
  }
  const { logo, drawn } = markShapes(route, sheet.tradeName.en);
  // a mark may shade its colours: every fill it uses is a palette colour
  for (const s of drawn) {
    if (idOf[norm(s.fill)]) continue;
    const id = `tint-${palette.length}`;
    idOf[norm(s.fill)] = id;
    palette.push({ id, name: id, hex: norm(s.fill), role: 'accent' });
  }
  const shapes = drawn.map((s) => ({ d: s.d, fill: idOf[norm(s.fill)] }));
  // no Arabic lockup or type for a client who did not choose Arabic (5bf)
  const ar = sheet.languages?.includes('ar') !== false;
  return {
    name: sheet.tradeName.en, slug: slugOf(sheet.tradeName.en), palette,
    ink: 'ink', paper: 'paper', mark: { grid: logo.size[0], shapes },
    wordmark: wordmarksOf(route, sheet),
    clearSpace: { unit: 0.25, multiple: 1 },
    minSize: { printMm: 20, screenPx: 96, iconPx: 24 },
    lockups: { gap: 0.8, wordmarkHeight: 0.42 },
    contrast: [{ text: 'ink', background: 'paper', use: 'text' }],
    type: { latin: { heading: 'inter-bold', body: 'inter-bold' },
      ...(ar ? { arabic: { heading: 'ibm-plex-sans-arabic-bold',
        body: 'ibm-plex-sans-arabic-bold' } } : {}) },
    pngWidths: [256] };
}

/** Every route's name is drawn (5bd), never set in a font. */
function wordmarksOf(route, sheet) {
  const gap = letteringGap(route, namesOf(sheet));
  if (gap) throw new KitRefused([gap]);
  const drawn = (w) => ({ label: w.label, d: w.d, capTop: w.capTop,
    baseline: w.baseline, colour: 'primary' });
  const { en, ar } = route.lettering;
  // an order without Arabic gets no Arabic wordmark (LEDGER 5bf)
  return { latin: drawn(en),
    ...(ar && sheet.languages?.includes('ar') !== false
      ? { arabic: drawn(ar) } : {}) };
}

// the client line of a stamp that is not in the delivery (held, 4wa)
const WAITS = JSON.parse(fs.readFileSync(new URL(
  '../../org/client-arabic/held.json', import.meta.url), 'utf8'))
  .lines['intake-logo-identity']['stamp.waits'].join('');

export const slugOf = (s) => String(s).toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'brand';

/** Builds the kit: files (the sheet's languages only, cards, signatures,
 * stamps) and the checks it passed. Throws KitRefused, naming every gap,
 * when the sheet is short or any check fails: nothing is then made. */
export async function makeKit(route, sheet, pictures = {}) {
  let langs;
  try { langs = languagesOf(sheet); } catch (e) {
    throw new KitRefused([e.message]);
  }
  // the lockup is drawn around a Latin name; an Arabic-only one waits
  if (!langs.includes('en')) {
    throw new KitRefused(['an Arabic-only logo kit waits for the Arabic '
      + 'lockup and guide: nothing is made']);
  }
  const identity = fitIdentity(route, sheet);
  if (!identity) throw new KitRefused([`the mark ${route.mark} is too `
    + 'fine to pass the legibility gate at any size']);
  const kit = await KIT.buildBusinessKit({ identity, sheet, langs,
    ...(pictures.hero ? { photo: pictures.hero } : {}) });
  // no stamp without the client's yes and a licence: the kit says so
  const stamps = sheet.wordingCleared
    && sheet.licence?.number?.status === 'confirmed' ? stampFiles(sheet)
    : [{ path: 'stamp-waits.txt', bytes: Buffer.from(`${WAITS}\n`) }];
  // the logo itself: English, Arabic, bilingual, stacked and mark-only,
  // in colour, one colour, reversed and black, as svg, pdf and png
  const logo = (await BKK.buildKitFull(BKK.parseIdentity(identity)))
    .files.map((f) => ({ path: `logo/${f.path}`,
      bytes: Buffer.from(f.bytes) }))
    .filter((f) => langs.includes('ar')
      || !/arabic|bilingual|-ar\b/i.test(f.path));
  const files = [...kit.files.map((f) => ({ path: f.path, bytes: f.bytes })),
    ...stamps, ...logo, ...extraFiles(identity),
    ...deliveryFiles(identity, logo, langs),
    { path: 'logo/route-lockup.svg', bytes: Buffer.from(route.svg) },
    { path: 'logo/print-colours.txt', bytes: Buffer.from(colourSheet(
      colourRows(markColours(route, sheet.tradeName.en), route.spec))) }];
  // the card bans (LEDGER 4tb): every face of every card, every fault
  // ... and the digital card pages and email signatures (ruling 1)
  const ds = KIT.parseSheet(sheet), store = !!ds.store;
  const bans = [cardBansGate(KIT.cardRecords(identity, ds), store),
    surfaceBansGate(KIT.surfaceRecords(identity, ds), store)];
  const faults = bans.flatMap((b) => b.faults);
  const ban = (f) => ({ name: `card bans: ${f}`, ok: false });
  const checks = [...kit.checks.map((c) => ({ name: c.name, ok: c.ok })),
    ...(faults.length ? faults.map(ban) : [{ name: 'card bans: every '
      + 'card face, card page and signature passes', ok: true }])];
  return { files, checks, manifest: kit.manifest };
}

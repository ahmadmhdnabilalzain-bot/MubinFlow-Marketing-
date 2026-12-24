// Five logo routes from a brief (LEDGER 4rf, 4rp, 4rq). An agent
// proposes five routes; the library draws each as a real lockup; the
// gate below refuses a set whose routes are one idea twice: they must
// differ in mark family, idea, palette and type, and a second set must
// share no mark with the first. Code holds no route of its own (4le):
// it only checks what the agent wrote and draws it.
import { ROUNDS } from './logo-rounds.mjs';
import { symbolFaults as drawnMarkFaults } from './lettering-craft.mjs';
import './logo-tsx.mjs';
import { LIB } from './logo-lib.mjs';
import { readFileSync } from 'node:fs';
import { overlap } from './concept-breadth.mjs';
import { ideaFaults, symbolFaults } from './logo-symbol.mjs';
import { makeSymbol } from './logo-symbol-road.mjs';
import { identityOf } from './logo-kit.mjs';
import { lettered } from './lettering-route.mjs';
import { options } from './lettering-draw.mjs';
import { weightFaults } from './lettering-weight.mjs';
import { cleanMarks, clicheFaults } from './logo-ban-cliche.mjs';
import { lowerSpec, onlyPantone, pantoneProblems } from
  './logo-pantone.mjs';

const { marketingLogo, marketingLogoRoles, marketingLogoSvg } = LIB;
const BKK = { ...await import(new URL('../../packages/brand-kit/src/'
  + 'index.ts', import.meta.url).href), ...await import(new URL(
  '../../packages/brand-kit/src/geometry.ts', import.meta.url).href) };

/** The marks the kit can carry through cards, signatures and stamps:
 * the ones that pass the brand kit's own gates, from some size
 * (tools/logo-kit-marks.mjs keeps the list; a test keeps it true). */
export const KIT_MARKS = JSON.parse(readFileSync(new URL(
  './logo-kit-marks.json', import.meta.url), 'utf8'));

export const OFFERED = [...LIB.MARKETING_LOGOS, ...LIB.MARKETING_KIT_LOGOS]
  .filter((l) => l.id in KIT_MARKS);

/** Whether a set of five can still be drawn from the marks left. */
export function markPool(earlier = [], sector) {
  const from = sector === undefined ? OFFERED : cleanMarks(OFFERED, sector);
  const left = from.filter((l) => !earlier.includes(l.id));
  return { left: left.length, families: new Set(left.map((l) => l.family))
    .size, enough: left.length >= SET_SIZE
    && new Set(left.map((l) => l.family)).size >= MIN_FAMILIES };
}

export const SET_SIZE = 5;
export const FONTS = ['inter', 'poppins', 'dm-serif', 'abril', 'bebas',
  'archivo', 'script', 'blackletter'];
export const LAYOUTS = ['side', 'split', 'stack', 'after', 'under'];
const HEX = /^#[0-9a-fA-F]{6}$/;
const KEYS = ['ground', 'ink', 'primary', 'secondary', 'accent'];
export const IDEA_SAME = 0.5;
export const MIN_FAMILIES = 4;
export const MIN_FONTS = 3;
export const HUE_GAP = 20;

export const SYSTEM = 'You are a senior logo designer at a UAE agency. '
  + 'Reply with JSON only.';

/** The marks the agent may choose, one line each (id, family, feeling);
 * with a sector, only the marks that carry no banned cliché (4ta). */
export const catalogueLines = (sector) => (sector === undefined ? OFFERED
  : cleanMarks(OFFERED, sector))
  .map((l) => `${l.id} | ${l.family} | ${l.about}`).join('\n');

const SYMBOL_ASK = 'Each route has its own symbol, designed by a picture '
  + 'model from your written idea. Write the idea only, never a drawing: '
  + '"symbol":{"says":"what it says","why":"why it is this brand\'s",'
  + '"rivals":["what rivals use"],"subject":"the one thing shown, no '
  + 'letters"}. No library mark is used.\n';

export function routesTask(brief, set = 1, earlier = [], sector) {
  return `Brief (the client's own words):\n${JSON.stringify(brief)}\n\n`
    + `Make set ${set}: exactly ${SET_SIZE} logo routes that are `
    + 'literally different ideas, not one idea in five colours: each '
    + 'tells a different story about the business, a different palette '
    + 'world and a different face.\n'
    + SYMBOL_ASK
    + `Faces: ${FONTS.join(', ')}. Layouts: ${LAYOUTS.join(', ')}.\n`
    + 'JSON: {"routes":[{"name":"","idea":"","story":"","symbol":{},'
    + '"font":"","layout":"","palette":{"ground":"#hex","ink":"#hex",'
    + '"primary":"#hex","secondary":"#hex","accent":"#hex"},'
    + '"spec":{"#hex":{"pantone":"PANTONE ... C"}},'
    + '"headline":{"en":"","ar":""}}]}. English and formal Arabic. In '
    + '"spec" suggest a Pantone reference for every colour the mark is '
    + 'drawn in (primary, secondary, accent, ink as used), lower-case hex '
    + 'keys. Never state one you do not know.';
}

export function parseRoutes(text) {
  const m = /\{[\s\S]*\}/.exec(String(text ?? ''));
  if (!m) return [];
  try {
    const r = JSON.parse(m[0]).routes;
    return Array.isArray(r) ? r : [];
  } catch { return []; }
}

const hue = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)
    / 255);
  const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
  if (d === 0) return -1; // grey: no hue
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2
    : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
};
const gap = (a, b) => {
  const x = hue(a), y = hue(b);
  if (x < 0 || y < 0) return x === y ? 0 : 180;
  const d = Math.abs(x - y);
  return Math.min(d, 360 - d);
};

export function one(r, i, sector, { unmade = false } = {}) {
  const out = [];
  const at = `route ${i + 1}`;
  const logo = OFFERED.find((l) => l.id === r?.mark);
  const drawn = drawnMarkFaults(r?.mark);
  if (unmade) {
    // the symbol is not made yet: its words were checked as an idea
  } else if (r?.symbol) {
    out.push(...symbolFaults(r.symbol).map((f) => `${at}: ${f}`));
  } else if (drawn.length) out.push(`${at}: ${drawn[0]}`);
  else if (!logo) {
    out.push(`${at}: the mark "${r?.mark}" is not in the library`);
  }
  else if (sector !== undefined) {
    out.push(...clicheFaults(logo, { sector }).map((f) => `${at}: ${f}`));
  }
  if (!FONTS.includes(r?.font)) out.push(`${at}: unknown face`);
  if (!LAYOUTS.includes(r?.layout)) out.push(`${at}: unknown layout`);
  for (const k of KEYS) {
    if (!HEX.test(r?.palette?.[k] ?? '')) out.push(`${at}: palette ${k}`);
  }
  for (const k of ['name', 'idea', 'story']) {
    if (String(r?.[k] ?? '').trim().length < 3) out.push(`${at}: no ${k}`);
  }
  for (const l of ['en', 'ar']) {
    if (String(r?.headline?.[l] ?? '').trim().length < 2) {
      out.push(`${at}: no ${l} headline`);
    }
  }
  return out;
}

// library routes must differ in family and mark; generated symbols are
// kept apart by the look-alike check as each is made
function markProblems(routes) {
  if (routes.every((r) => r.symbol)) return [];
  const out = [];
  const fam = (r) => marketingLogo(r.mark).family;
  if (new Set(routes.map(fam)).size < MIN_FAMILIES) {
    out.push(`the marks come from fewer than ${MIN_FAMILIES} families`);
  }
  if (new Set(routes.map((r) => r.mark)).size < SET_SIZE) {
    out.push('two routes use the same mark');
  }
  return out;
}

/** What is wrong with a set: empty means the five are different. */
export function routeProblems(routes, earlierMarks = [], sector,
  { unmade = false } = {}) {
  if (routes.length !== SET_SIZE) {
    return [`a set is exactly ${SET_SIZE} routes, not ${routes.length}`];
  }
  const out = routes.flatMap((r, i) => one(r, i, sector, { unmade }));
  if (out.length) return out;
  if (!unmade) out.push(...markProblems(routes));
  if (new Set(routes.map((r) => r.font)).size < MIN_FONTS) {
    out.push(`fewer than ${MIN_FONTS} different faces`);
  }
  for (const r of routes) {
    if (!unmade && earlierMarks.includes(r.mark)) {
      out.push(`${r.mark} was in the first set`);
    }
  }
  for (let i = 0; i < SET_SIZE; i++) {
    for (let j = i + 1; j < SET_SIZE; j++) {
      const a = routes[i], b = routes[j];
      if (overlap(`${a.idea} ${a.story}`, `${b.idea} ${b.story}`)
        >= IDEA_SAME) out.push(`routes ${i + 1} and ${j + 1}: one idea`);
      if (gap(a.palette.primary, b.palette.primary) < HUE_GAP) {
        out.push(`routes ${i + 1} and ${j + 1}: the same colour world `
          + `(${a.palette.primary} and ${b.palette.primary} are less than `
          + `${HUE_GAP} degrees of hue apart)`);
      }
    }
  }
  // asked last, so that a set's own faults are told with them
  // the colours of a mark are known only once it is made
  if (!unmade) routes.forEach((r, i) => out.push(...pantoneProblems(r)
    .map((p) => `route ${i + 1}: ${p}`)));
  return out;
}

/** The route drawn: a lockup in its own colours and face. */
export function drawRoute(r, name) {
  if (r.symbol) return symbolLockup(r, name);
  const logo = marketingLogo(r.mark);
  const roles = marketingLogoRoles(logo);
  const set = [r.palette.primary, r.palette.secondary, r.palette.accent];
  const colours = roles.map((_, i) => i === roles.length - 1
    ? r.palette.ink : set[i % set.length]);
  return marketingLogoSvg(r.mark, { name, font: r.font, layout: r.layout,
    animate: false, part: 'lockup', colours, finish: 'flat' });
}

/** A face that code cannot change for this name is asked for again
 * before any picture is paid (5bd). */
async function faceFaults(font, names) {
  const none = [[font, names.en], ['arabic', names.ar]].flatMap(([f, n]) =>
    (n && !options(f, n).length
      ? [`the face ${f} offers no drawn change for "${n}"`] : []));
  if (none.length) return none;
  return (await weightFaults(font, names))
    .map((f) => `the face ${font} sits badly beside the Arabic: ${f}`);
}

/** What is wrong with the five as written, before any picture. */
async function ideaSetProblems(drafts, sector, names) {
  if (drafts.length !== SET_SIZE) {
    return [`a set is exactly ${SET_SIZE} routes, not ${drafts.length}`];
  }
  const each = await Promise.all(drafts.map(async (r, i) => [
    ...ideaFaults(r?.symbol, { sector }),
    ...one({ ...r, symbol: undefined, mark: OFFERED[0].id }, i),
    ...FONTS.includes(r?.font) ? await faceFaults(r.font, names) : []]
    .map((f) => (f.startsWith('route') ? f : `route ${i + 1}: ${f}`))));
  return each.flat();
}

/** The symbol of each route, one after the other, each unlike the last. */
async function symbolsFor(drafts, { symbols, sector, names }) {
  const routes = [], taken = [...symbols.taken ?? []];
  let budget = symbols.maxUsd;
  for (const [i, r] of drafts.entries()) {
    const made = await makeSymbol(r.symbol, { sector, taken,
      ports: { ...symbols, maxUsd: budget } });
    budget -= made.spentUsd;
    if (!made.ok) {
      return { ok: false, faults: made.faults.map((f) =>
        `route ${i + 1}: ${f}`) };
    }
    taken.push({ id: `route ${i + 1}`, d: made.symbol.master.d });
    const drawn = await lettered({ ...r, mark: 'symbol',
      symbol: made.symbol }, names, { letter: symbols.letter,
      about: r.symbol.says });
    if (!drawn.ok) {
      return { ok: false, faults: drawn.faults.map((f) =>
        `route ${i + 1}: ${f}`) };
    }
    routes.push(drawn.route);
  }
  return { ok: true, routes };
}

/** A generated symbol set with the lettering of the code road: the
 * brand kit's own lockup of the route's identity. */
function symbolLockup(r, name) {
  const ar = r.lettering?.ar?.label;
  const id = BKK.parseIdentity(identityOf(r,
    { tradeName: { en: name, ...ar ? { ar } : {} } }));
  const lay = BKK.layout(id, ['stack', 'under'].includes(r.layout)
    ? 'stacked' : 'horizontal');
  const hex = Object.fromEntries(id.palette.map((p) => [p.id, p.hex]));
  const b = BKK.union(lay.items.map((i) => BKK.bbox(i.cmds)));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x0} ${b.y0} `
    + `${b.x1 - b.x0} ${b.y1 - b.y0}">${lay.items.map((i) => `<path fill="${
      hex[i.colour]}" d="${BKK.toD(i.cmds)}"/>`).join('')}</svg>`;
}

/** Asks for a set until it passes the gate (three tries), then draws
 * it. `ask(task, system)` answers text; nothing here is paid itself. */
export async function makeRoutes({ brief, name, nameAr, set = 1,
  earlier = [], ask, sector, symbols }) {
  if (!symbols) {
    return { ok: false, set, problems: ['a symbol is made only from a '
      + 'picture request (5be)'] };
  }
  let notes = [];
  for (let n = 0; n < ROUNDS.words; n++) {
    const task = routesTask(brief, set, earlier, sector)
      + (notes.length ? `\nFix these problems:\n${notes.join('\n')}` : '');
    const drafts = parseRoutes(await ask(task, SYSTEM));
    // the words are checked before any picture is paid for
    notes = await ideaSetProblems(drafts, sector,
      { en: name, ar: nameAr });
    if (notes.length) continue;
    notes = routeProblems(drafts.map((r) => ({ ...r, symbol: undefined,
      mark: 'symbol' })), earlier, sector, { unmade: true });
    if (notes.length) continue;
    const made = await symbolsFor(drafts, { symbols, sector,
      names: { en: name, ar: nameAr } });
    if (!made.ok) return { ok: false, set, problems: made.faults };
    const routes = made.routes;
    // pictures are paid for once a set: what is wrong now ends it
    notes = routeProblems(routes, earlier, sector);
    if (notes.length === 0 || onlyPantone(notes)) {
      return { ok: true, set, routes: routes.map((r, i) => ({
        ...r, spec: lowerSpec(r.spec), id: `s${set}-r${i + 1}`,
        svg: drawRoute(r, name),
        ...(sector === undefined ? {} : { sector }) })) };
    }
    break;
  }
  return { ok: false, set, problems: notes };
}

// Five logo routes from a brief (LEDGER 4rf, 4rp, 4rq). An agent
// proposes five routes; the library draws each as a real lockup; the
// gate below refuses a set whose routes are one idea twice: they must
// differ in mark family, idea, palette and type, and a second set must
// share no mark with the first. Code holds no route of its own (4le):
// it only checks what the agent wrote and draws it.
import { symbolFaults } from './lettering-craft.mjs';
import './logo-tsx.mjs';
import { LIB } from './logo-lib.mjs';
import { readFileSync } from 'node:fs';
import { overlap } from './concept-breadth.mjs';
import { cleanMarks, clicheFaults } from './logo-ban-cliche.mjs';
import { lowerSpec, onlyPantone, pantoneProblems } from
  './logo-pantone.mjs';

const { marketingLogo, marketingLogoRoles, marketingLogoSvg } = LIB;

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

export function routesTask(brief, set = 1, earlier = [], sector) {
  return `Brief (the client's own words):\n${JSON.stringify(brief)}\n\n`
    + `Make set ${set}: exactly ${SET_SIZE} logo routes that are `
    + 'literally different ideas, not one idea in five colours: each '
    + 'tells a different story about the business, uses a different '
    + 'mark from the list, a different palette world and a different '
    + 'face. Marks you may use (id | family | feeling):\n'
    + `${catalogueLines(sector)}\n\n`
    + (earlier.length ? `Do not reuse these marks: ${earlier.join(', ')}.\n`
      : '')
    + `Faces: ${FONTS.join(', ')}. Layouts: ${LAYOUTS.join(', ')}.\n`
    + 'JSON: {"routes":[{"name":"","idea":"","story":"","mark":"id",'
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

export function one(r, i, sector) {
  const out = [];
  const at = `route ${i + 1}`;
  const logo = OFFERED.find((l) => l.id === r?.mark);
  const drawn = symbolFaults(r?.mark);
  if (drawn.length) out.push(`${at}: ${drawn[0]}`);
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

/** What is wrong with a set: empty means the five are different. */
export function routeProblems(routes, earlierMarks = [], sector) {
  if (routes.length !== SET_SIZE) {
    return [`a set is exactly ${SET_SIZE} routes, not ${routes.length}`];
  }
  const out = routes.flatMap((r, i) => one(r, i, sector));
  if (out.length) return out;
  const fam = (r) => marketingLogo(r.mark).family;
  if (new Set(routes.map(fam)).size < MIN_FAMILIES) {
    out.push(`the marks come from fewer than ${MIN_FAMILIES} families`);
  }
  if (new Set(routes.map((r) => r.mark)).size < SET_SIZE) {
    out.push('two routes use the same mark');
  }
  if (new Set(routes.map((r) => r.font)).size < MIN_FONTS) {
    out.push(`fewer than ${MIN_FONTS} different faces`);
  }
  for (const r of routes) {
    if (earlierMarks.includes(r.mark)) {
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
  routes.forEach((r, i) => out.push(...pantoneProblems(r)
    .map((p) => `route ${i + 1}: ${p}`)));
  return out;
}

/** The route drawn: a lockup in its own colours and face. */
export function drawRoute(r, name) {
  const logo = marketingLogo(r.mark);
  const roles = marketingLogoRoles(logo);
  const set = [r.palette.primary, r.palette.secondary, r.palette.accent];
  const colours = roles.map((_, i) => i === roles.length - 1
    ? r.palette.ink : set[i % set.length]);
  return marketingLogoSvg(r.mark, { name, font: r.font, layout: r.layout,
    animate: false, part: 'lockup', colours, finish: 'flat' });
}

/** Asks for a set until it passes the gate (three tries), then draws
 * it. `ask(task, system)` answers text; nothing here is paid itself. */
export async function makeRoutes({ brief, name, set = 1, earlier = [], ask,
  sector }) {
  if (!markPool(earlier, sector).enough) {
    return { ok: false, set, code: 'no-marks', problems: [
      'the library has no more kit-ready marks for another set'
      + (sector === undefined ? ''
        : ` free of banned clichés (4ta) for ${sector}`)] };
  }
  let notes = [];
  for (let n = 0; n < 3; n++) {
    const task = routesTask(brief, set, earlier, sector)
      + (notes.length ? `\nFix these problems:\n${notes.join('\n')}` : '');
    const routes = parseRoutes(await ask(task, SYSTEM));
    notes = routeProblems(routes, earlier, sector);
    if (notes.length === 0 || (n > 0 && onlyPantone(notes))) {
      return { ok: true, set, routes: routes.map((r, i) => ({
        ...r, spec: lowerSpec(r.spec), id: `s${set}-r${i + 1}`,
        svg: drawRoute(r, name),
        ...(sector === undefined ? {} : { sector }) })) };
    }
  }
  return { ok: false, set, problems: notes };
}

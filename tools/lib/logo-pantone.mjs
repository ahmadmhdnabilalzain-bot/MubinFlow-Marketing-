// The colours a route's mark is drawn in, and the Pantone reference the
// designer suggested for each. A reference is the designer's suggestion,
// never ours: none is made up here, and wherever one is shown it says it
// must be confirmed against a swatch book.
import './logo-tsx.mjs';
import { shapesOf } from './logo-svg.mjs';
import { LIB } from './logo-lib.mjs';

export const SUGGESTED = 'suggested, confirm against a Pantone swatch '
  + 'book before printing';
const PANTONE = /^(PANTONE|PMS) [A-Z0-9][A-Z0-9 -]{0,30} [CUM]$/i;

const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  .reduce((n, v, k) => n + v * [0.2126, 0.7152, 0.0722][k], 0);

/** The kit sets dark ink on a light paper whatever the route's own
 * ground: a route on a dark ground gives the kit its two the other
 * way round, and its reversed lockups carry the dark look. */
export function kitInks(p) {
  const [dark, light] = lum(p.ink) <= lum(p.ground)
    ? [p.ink, p.ground] : [p.ground, p.ink];
  return { ...p, ink: dark, ground: light };
}

/** The mark's filled shapes as the kit draws them for a route. */
export function markShapes(route, name = '') {
  const p = kitInks(route.palette);
  // a generated symbol (5be): its clean master, one colour
  if (route.symbol) {
    return { logo: { id: 'symbol', size: [100, 100], tags: [] },
      drawn: [{ d: route.symbol.master.d, fill: p.primary.toLowerCase() }] };
  }
  const logo = LIB.marketingLogo(route.mark);
  const roles = LIB.marketingLogoRoles(logo).length;
  const set = [p.primary, p.secondary, p.accent];
  const colours = Array.from({ length: roles }, (_, i) =>
    i === roles - 1 ? p.ink : set[i % set.length]);
  return { logo, drawn: shapesOf(logo.draw(colours, name)) };
}

export const markColours = (route, name) => [...new Set(markShapes(route,
  name).drawn.map((s) => s.fill.toLowerCase()))];

/** The route's `spec` with lower-case hex keys. */
export const lowerSpec = (spec) => Object.fromEntries(Object.entries(
  spec ?? {}).map(([k, v]) => [k.toLowerCase(), v]));

export const reference = (spec, hex) => {
  const p = String(lowerSpec(spec)[hex.toLowerCase()]?.pantone ?? '').trim();
  return PANTONE.test(p) ? p : null;
};

/** What a route still lacks: one line for each colour of its mark. */
export const pantoneProblems = (route) => markColours(route)
  .filter((h) => !reference(route.spec, h))
  .map((h) => `in "spec" give "${h}" a Pantone reference (as `
    + '"PANTONE 123 C"), if you know one');

/** True when only references are asked for: asked once, then a colour
 * without one goes on without it, so that none is made up. */
export const onlyPantone = (notes) => notes.every((n) =>
  /a Pantone reference \(as "PANTONE 123 C"\), if you know one$/.test(n));

const cmyk = (rgb) => {
  const k = 1 - Math.max(...rgb) / 255;
  if (k >= 1) return [0, 0, 0, 100];
  return [...rgb.map((v) => (1 - v / 255 - k) / (1 - k) * 100), k * 100]
    .map(Math.round);
};

/** One row per colour: hex, RGB, CMYK and the suggestion, which is left
 * out when there is none or it is not a reference. */
export const colourRows = (hexes, spec) => hexes.map((hex) => {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const pantone = reference(spec, hex);
  return { hex, rgb, cmyk: cmyk(rgb), ...(pantone ? { pantone } : {}) };
});

/** The colour sheet in the delivered kit. */
export const colourSheet = (rows) => ['Logo colours', '',
  ...rows.flatMap((r) => [`${r.hex}`, `  RGB ${r.rgb.join(' ')}`,
    `  CMYK ${r.cmyk.join(' ')}`,
    ...(r.pantone ? [`  ${r.pantone} (${SUGGESTED})`] : []), ''])]
  .join('\n');

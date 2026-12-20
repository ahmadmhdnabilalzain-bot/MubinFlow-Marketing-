// Logo gate: surfaces (LEDGER 4ta; owner items 60, 75, 56, 117). The
// logo is tested on pure white and on our deepest void #08080A (the
// owner's #070709 and #09090B read as that void, ruling 3). A master
// that fails one surface needs its other-surface version: the kit's
// logo-light.svg is drawn for #FFFFFF and logo-dark.svg for the void.
import { coloursOf } from './logo-ban-colour.mjs';

const fault = (ban, code, msg) => `ban-${ban} ${code}: ${msg}`;
export const WHITE = '#ffffff';
export const VOID = '#08080a';
/** The owner's two near blacks, read as the void. */
export const VOID_ALIASES = ['#070709', '#09090b'];
export const MIN_CONTRAST = 3;

const lin = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92
  : ((s + 0.055) / 1.055) ** 2.4; };
const lum = (h) => [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16)))
  .reduce((a, v, k) => a + v * [0.2126, 0.7152, 0.0722][k], 0);

/** WCAG contrast of two '#rrggbb' colours. */
export function contrast(a, b) {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** The faults of one version on one surface: every ink colour must
 * reach 3:1 against it. */
export function onSurfaceFaults(svg, surface, label) {
  const bad = coloursOf(svg).filter((c) => contrast(c.hex, surface)
    < MIN_CONTRAST);
  const ban = surface === WHITE ? 75 : 60;
  return [...new Set(bad.map((c) => c.hex))].map((h) => fault(ban,
    'low-contrast', `${label}: ${h} on ${surface} is ${contrast(h,
      surface).toFixed(1)}:1 (needs ${MIN_CONTRAST}:1)`));
}

/** Items 60, 75: the light version on white, the dark one on the void;
 * both versions must exist (items 56, 117). */
export function surfaceFaults({ light, dark }) {
  const out = [];
  if (!light) out.push(fault(75, 'no-light', 'no version for #FFFFFF '
    + '(logo-light.svg)'));
  else out.push(...onSurfaceFaults(light, WHITE, 'logo-light'));
  if (!dark) out.push(fault(60, 'no-dark', 'no version for the void '
    + '#08080A (logo-dark.svg)'));
  else out.push(...onSurfaceFaults(dark, VOID, 'logo-dark'));
  return out;
}

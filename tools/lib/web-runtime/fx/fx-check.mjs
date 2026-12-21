// What the assembler checks for fx-piece: the owner's bans keep the orb
// and beige or purple grounds off, the colours are real hex values, and
// the card pieces need the mount's own pictures (files of the order).
import { altFaults, isBeige } from './checks.mjs';

const CARDS = ['tunnel', 'helix', 'tilt'];
/** Saturated violet or purple: the purple-blue glow the bans refuse. */
export function isPurple(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return false;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)
    / 255);
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo;
  const l = (hi + lo) / 2;
  if (d === 0) return false;
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = hi === r ? ((g - b) / d + (g < b ? 6 : 0)) * 60
    : hi === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60;
  return h >= 255 && h <= 320 && s >= 0.35 && l >= 0.15 && l <= 0.85;
}

export function fxPieceFaults(d, props, inner, files) {
  const out = [];
  if (props.name === 'orb') {
    return [`${d.id}: "orb" is refused by the UI bans (ui-bans-2, part C): `
      + 'orbs used to mean "smart"; name tunnel, helix, tilt, blob, glass, '
      + 'sculpt, star or beams'];
  }
  const cols = props.colours ?? [];
  if (cols.length < 2 || cols.length > 6) {
    out.push(`${d.id}: props.colours needs 2 to 6 hex colours of the `
      + 'brand, the ground first');
  }
  for (const c of cols) {
    if (isBeige(c)) out.push(`${d.id}: ${c} is beige or cream, which the `
      + 'design bans keep off; name a grey or a colour of the brand');
    if (isPurple(c)) out.push(`${d.id}: ${c} is a saturated purple, which `
      + 'the design bans keep off (purple-blue glows); name a colour of '
      + 'the brand');
  }
  if (!CARDS.includes(props.name)) return out;
  const re = /<img\b[^>]*\ssrc\s*=\s*("([^"]*)"|'([^']*)')/gi;
  const srcs = [...inner.matchAll(re)]
    .map((m) => (m[2] ?? m[3]).replace(/^\//, ''));
  if (!srcs.length) out.push(`${d.id}: ${props.name} shows the mount's own `
    + 'pictures as cards; the mount must hold <img src=(a file of the '
    + 'order) alt=...>');
  if (srcs.length > 12) out.push(`${d.id}: at most 12 pictures`);
  out.push(...altFaults(d.id, inner), ...srcs.filter((s) =>
    !files.includes(s)).map((s) => `${d.id}: the picture "${s}" is not a `
    + 'file of this order'));
  return out;
}

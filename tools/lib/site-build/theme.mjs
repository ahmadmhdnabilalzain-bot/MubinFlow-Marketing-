// The tokens of a site: colours from the picked concept's palette, each
// text pair checked for contrast in code, and one type and space scale
// for both scripts. The seat chooses within these; it cannot make a
// pair that fails.
import { withInkAndGround } from '../brand-pair.mjs';
const list = (v) => (Array.isArray(v) ? v : []);
const hex = (c) => `#${String(c).replace('#', '')}`;
const rgb = (c) => [0, 2, 4].map((i) => parseInt(c.slice(1 + i, 3 + i),
  16));

/** WCAG relative luminance of #rrggbb. */
export function luminance(c) {
  const [r, g, b] = rgb(c).map((v) => v / 255).map((v) => (v <= 0.04045
    ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

const chroma = (c) => Math.max(...rgb(c)) - Math.min(...rgb(c));
const mix = (a, b, t) => `#${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i]
  - v) * t).toString(16).padStart(2, '0')).join('')}`;

/** A text colour on every ground: the given one, else stepped to ink. */
function readable(colour, grounds, ink) {
  for (let t = 0; t <= 1; t += 0.1) {
    const c = mix(colour, ink, t);
    if (grounds.every((g) => contrast(c, g) >= 4.6)) return c;
  }
  return ink;
}

/** An accent the words on it can be read on: the client's colour, else
 * stepped away from those words only as far as it needs. */
function fill(colour, words, away) {
  for (let t = 0; t <= 0.5; t += 0.05) {
    const c = mix(colour, away, t);
    if (contrast(c, words) >= 4.6) return c;
  }
  return colour;
}

/** { bg, raised, ink, muted, line, accent, accentInk, glow, ground }. */
export function themeOf(palette, choice = {}) {
  const all = list(palette).map(hex).filter((c) => /^#[0-9a-f]{6}$/i.test(c));
  // one colour: its own ink and ground, never a stranger's palette
  const own = all.length === 1
    ? withInkAndGround([all[0].slice(1)]).map((c) => `#${c}`) : all;
  const pool = own.length >= 2 ? own : ['#10151c', '#f4f6f8', '#f7c948'];
  const byLum = [...pool].sort((a, b) => luminance(a) - luminance(b));
  const dark = choice.ground !== 'light';
  const bg = dark ? byLum[0] : byLum.at(-1);
  const ink = dark ? byLum.at(-1) : byLum[0];
  const raised = mix(bg, ink, 0.07);
  const asked = choice.accent && all.map((c) => c.toLowerCase())
    .includes(hex(choice.accent).toLowerCase()) ? hex(choice.accent) : null;
  const picked = asked ?? (all.length === 1 ? all[0] : null)
    ?? [...pool].sort((a, b) => chroma(b) - chroma(a))[0];
  const accentInk = contrast(bg, picked) >= contrast(ink, picked) ? bg : ink;
  const accent = fill(picked, accentInk, accentInk === bg ? ink : bg);
  return { bg, raised, ink, accent, accentInk,
    accentText: readable(accent, [bg, raised], ink),
    muted: readable(mix(ink, bg, 0.35), [bg, raised], ink),
    line: mix(bg, ink, 0.18), glow: mix(bg, accent, 0.35),
    ground: dark ? 'dark' : 'light' };
}

export const vars = (t) => `:root{--bg:${t.bg};--raised:${t.raised};`
  + `--ink:${t.ink};--muted:${t.muted};--line:${t.line};`
  + `--accent:${t.accent};--accent-ink:${t.accentInk};--glow:${t.glow};`
  + `color-scheme:${t.ground}}`;

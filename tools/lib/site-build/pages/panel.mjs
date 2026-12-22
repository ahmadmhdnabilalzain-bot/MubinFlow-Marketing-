// One lit panel holding one screen. Screens are never mirrored.
import { esc } from '../html.mjs';

/** A phone's own, readable crop of a screen. The end tag keeps the
 * picture step from wrapping the picture a second time, which would hand
 * a phone the whole screen, cut at both sides. */
const small = (f) => `<source media="(max-width:40rem)" srcset="${f.src}" `
  + `width="${f.w}" height="${f.h}"></source>`;

export function panel(s, cls, alt, { eager, crop, sizes } = {}) {
  const rtl = /-ar(-cut)?\.\w+$/.test(s.src) ? ' class="pp-rtl"' : '';
  const img = `<img${rtl} src="${s.src}" width="${s.w}" height="${s.h}" alt="${
    esc(alt)}"${alt ? '' : ' role="presentation"'}${
    eager ? ' fetchpriority="high"' : ' loading="lazy"'}${
    sizes ? ` data-sizes="${sizes}"` : ''}>`;
  const inner = crop && s.focus
    ? `<picture>${small(s.focus)}${img}</picture>` : img;
  return `<figure class="pp-panel ${cls}">${inner}</figure>`;
}

/** The screen of an id in a language: its own capture where one is
 * filed under "<id>-ar". */
export const screenIn = (ctx, id, lang) => ctx.screens[`${id}-${lang}`]
  ?? ctx.screens[id];

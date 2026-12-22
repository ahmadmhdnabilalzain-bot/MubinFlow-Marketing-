// One lit panel holding one screen. Screens are never mirrored.
import { esc } from '../html.mjs';

/** A phone's own, readable crop of a screen. */
const small = (f) => `<source media="(max-width:40rem)" srcset="${f.src}" `
  + `width="${f.w}" height="${f.h}">`;

export function panel(s, cls, alt, { eager, crop, sizes } = {}) {
  const img = `<img src="${s.src}" width="${s.w}" height="${s.h}" alt="${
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

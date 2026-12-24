// One lit panel holding one screen. Screens are never mirrored.
import { esc } from '../html.mjs';
import { measure } from './type-size.mjs';

// a page's own root: only the first address of a list is rooted for it
const set = (list) => list.map((v, i) => `${i ? '/' : ''}${v.src} ${v.w}w`)
  .join(', ');

export const source = (attrs, list, sizes) => `<source${attrs}`
  + ` type="image/webp" srcset="${set(list)}" sizes="${sizes}"></source>`;

/** `img`, with what a phone reads: its own twin of the screen, else a
 * readable crop of it. The sources are
 * written here, each closed: the picture step then leaves the picture as
 * it is, and does not wrap a second one that would hand a phone the
 * whole screen, cut at both sides. */
// the crop's own shape, so the phone holds its room before it loads
export const shape = (f) => (f.h ? ` width="${f.w}" height="${f.h}"` : '');

export const withCrop = (s, img) => (s.focus?.webp ? `<picture>${
  source(` media="(max-width:40rem)"${shape(s.focus)}`, [s.focus.webp].flat(),
    '100vw')}${
  source('', [s.webp].flat(), '100vw')}${img}</picture>`
  : img);

export function panel(s, cls, alt, { eager, crop, sizes, measured } = {}) {
  const rtl = /-ar(-cut)?\.\w+$/.test(s.src) ? ' class="pp-rtl"' : '';
  const img = `<img${rtl} src="${s.src}" width="${s.w}" height="${
    s.h}" alt="${esc(alt)}"${alt ? '' : ' role="presentation"'}${
    eager ? ' fetchpriority="high"' : ' loading="lazy"'}${
    sizes ? ` data-sizes="${sizes}"` : ''}${measured ? measure(s) : ''}>`;
  // a crop that ends between things needs no fade over its far side
  const clean = `${s.detail || s.phone ? ' pp-clean' : ''}${
    s.phone && crop ? ' pp-phone' : ''}`;
  return `<figure class="pp-panel ${cls}${clean}">${
    crop ? withCrop(s, img) : img}</figure>`;
}

/** The screen of an id in a language: its own capture where one is
 * filed under "<id>-ar". An order's `screensLanguage` settles the
 * language of the captures, whatever the page's is. */
export const screenIn = (ctx, id, lang) =>
  ctx.screens[`${id}-${ctx.screensLanguage ?? lang}`] ?? ctx.screens[id];

/** An order that asks for English screens registers no Arabic one. */
export function screenLanguageFaults(order) {
  const asked = order?.screensLanguage;
  if (asked === undefined) return [];
  if (asked !== 'en') {
    return [`screensLanguage is "${asked}": only "en" is known`];
  }
  return (order.screenAssets ?? []).filter((a) => /-ar(-|$)/.test(a.id))
    .map((a) => `screensLanguage is "en" but screen "${a.id}" is Arabic`);
}

/** A screen as a composed page shows it: its crop ending on whole rows
 * (`variant`), and on a phone its twin, else its detail. */
export const whole = (s, variant = 'rows') => ({ ...s, ...s[variant],
  focus: s.phone ?? s.detail ?? s.focus });

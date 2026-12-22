// One filed picture of a story, as markup. Screens are never mirrored;
// the ring over a shared value is the page pointing, not a change to the
// picture.
import { esc } from '../html.mjs';

/** The picture of a screen in a language. */
export const shown = (story, id, lang) => story.pictures[id]?.[lang];

const percent = (v) => `${(v * 100).toFixed(2)}%`;

/** Rings over the boxes a capture measured, as parts of the picture. */
export const rings = (boxes = []) => boxes.map(([x, y, w, h], i) => `<i `
  + `class="sty-ring" aria-hidden="true" style="inset-inline-start:`
  + `${percent(x)};inset-block-start:${percent(y)};inline-size:${
    percent(w)};block-size:${percent(h)};--n:${i}"></i>`).join('');

/** A phone's own capture of the screen, in the same picture, so one
 * image is read whichever it is. */
const onPhone = (p) => (p ? `<source media="(max-width:39.99rem)" type=`
  + `"image/webp" srcset="/${p.small} ${p.half}w, /${p.src} ${p.w}w" `
  + `sizes="80vw" width="${p.w}" height="${p.h}"></source>` : '');

/** `o`: { alt, sizes, eager, cls, over, phone } */
export function shot(pic, o = {}) {
  const load = o.eager ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<div class="sty-shot ${o.cls ?? ''}" dir="ltr"><picture>${
    onPhone(o.phone)}<source type="image/webp" srcset="/${pic.small} ${
    pic.half}w, /${pic.src} ${pic.w}w" sizes="${o.sizes ?? '100vw'}">`
    + `</source><img src="${pic.src}" width="${pic.w}" height="${pic.h
    }" alt="${esc(o.alt ?? '')}"${o.alt ? '' : ' role="presentation"'} ${
      load}></picture>${
      o.over ?? ''}</div>`;
}

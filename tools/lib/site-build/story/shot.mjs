// One filed picture of a story, as markup. Screens are never mirrored;
// the ring over a shared value is the page pointing, not a change to the
// picture.
import { esc } from '../html.mjs';

/** The picture of a screen in a language. */
export const shown = (story, id, lang) => story.pictures[id]?.[lang];

const percent = (v) => `${(v * 100).toFixed(2)}%`;

/** A box measured on the capture, on the part of it that is shown. */
export const within = ([x, y, w, h], [cx, cy, cw, ch] = [0, 0, 1, 1]) => [
  (x - cx) / cw, (y - cy) / ch, w / cw, h / ch];

const inside = ([x, y, w, h]) => x >= 0 && y >= 0 && x + w <= 1.01
  && y + h <= 1.01;

/** Marks over the boxes a capture measured, as parts of the picture;
 * a box outside the shown part gets none. */
export const rings = (boxes = [], part) => boxes.map((b) => within(b, part))
  .filter(inside).map(([x, y, w, h], i) => `<i class="sty-ring" `
    + `aria-hidden="true" style="inset-inline-start:${percent(x)
    };inset-block-start:${percent(y)};inline-size:${percent(w)
    };block-size:${percent(h)};--n:${i}"></i>`).join('');

/** A phone's frame only round a picture as tall as a phone: a shorter one
 * stands as a card at its own height, so no frame is ever part empty. */
export const PHONE_TALL = 1.6;
export const framed = (cls, pic) => (cls === 'sty-hand'
  && pic.h / pic.w < PHONE_TALL ? 'sty-card' : cls);

/** A phone's own capture of the screen, in the same picture, so one
 * image is read whichever it is. */
const onPhone = (p) => (p ? `<source media="(max-width:39.99rem)" type=`
  + `"image/webp" srcset="/${p.small} ${p.half}w, /${p.src} ${p.w}w" `
  + `sizes="80vw" width="${p.w}" height="${p.h}"></source>` : '');

/** `o`: { alt, sizes, eager, cls, over, phone } */
export function shot(pic, o = {}) {
  const load = o.eager ? 'fetchpriority="high"' : 'loading="lazy"';
  const alt = `alt="${esc(o.alt ?? '')}"${o.alt ? ''
    : ' role="presentation"'}`;
  const set = `srcset="/${pic.small} ${pic.half}w, /${pic.src} ${pic.w}w"`;
  const source = `<source type="image/webp" ${set} sizes="${
    o.sizes ?? '100vw'}"></source>`;
  const img = `<img src="${pic.src}" width="${pic.w}" height="${pic.h}" ${
    alt} ${load}>`;
  return `<div class="sty-shot ${framed(o.cls ?? '', pic)}" dir="ltr">`
    + `<picture>${onPhone(o.phone ?? pic.onPhone)}${source}${img}</picture>${
      o.over ?? ''}</div>`;
}

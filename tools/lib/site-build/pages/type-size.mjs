// The smallest type of each filed screen, so a page can be held to a size
// a reader can read. The capture files it beside the picture, in
// text.json: { "<id>": { "text": product px, "scale": pixels per px } }.
import fs from 'node:fs';
import path from 'node:path';

/** What no product text in a picture may be drawn under, in CSS px. */
export const TYPE_FLOOR = 11;
// a capture wider than this is a desktop: beside words it reads too small
const DESKTOP = 800;

const read = (dir) => {
  const file = path.join(dir, 'text.json');
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8'))
    : {};
};

/** `screens`, each with its filed `type`, its phone twin's included.
 * `captures`: the order's screenAssets. */
export function typed(screens, captures) {
  // the twin's own measure stands in the same folder, listed or not
  const filed = Object.fromEntries(captures.flatMap((a) => {
    const at = read(path.dirname(a.file));
    const phone = `${a.id}-phone`;
    return [[a.id, at[a.id]], ...(at[phone] ? [[phone, at[phone]]] : [])];
  }));
  return Object.fromEntries(Object.entries(screens).map(([id, s]) => {
    const type = filed[id];
    const phone = s.phone && { phone: { ...s.phone,
      type: filed[`${id}-phone`] } };
    return [id, { ...s, ...(type ? { type } : {}), ...phone }];
  }));
}

/** Whether a screen's desktop picture should give way to its twin. */
export const tooWide = (s) => Boolean(s?.phone && s.type
  && s.w / s.type.scale > DESKTOP);

/** What the browser needs to measure a picture: its smallest type and
 * the width, in product px, that the picture shows. */
export const measure = (s) => (s.type ? ` data-type="${s.type.text
}" data-css="${Math.round(s.w / s.type.scale)}"` : '');

/** In the page: every measured picture whose type is drawn under
 * `floor`. A picture that is not shown is not read. */
export function smallType(floor) {
  return [...document.querySelectorAll('img[data-type]')].flatMap((img) => {
    const [w, h] = [img.clientWidth, img.clientHeight];
    if (!w) return [];
    // a contained picture is drawn at the smaller of its two scales
    const fit = getComputedStyle(img).objectFit === 'contain'
      ? Math.min(w, h * img.getAttribute('width')
        / img.getAttribute('height')) : w;
    const px = img.dataset.type * fit / img.dataset.css;
    return px < floor - 0.05 ? [`${img.alt.slice(0, 40) || img.getAttribute(
      'src')}: text draws at ${px.toFixed(1)} px`] : [];
  });
}

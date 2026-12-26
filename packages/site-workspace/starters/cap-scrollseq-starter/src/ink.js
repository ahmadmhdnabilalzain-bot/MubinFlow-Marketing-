// The words over the film are black or white, whichever reads better on
// the pixels under them, frame by frame. No plate is put behind text.

const linear = (v) => (v <= 10 ? v / 3294.6
  : ((v / 255 + 0.055) / 1.055) ** 2.4);
const light = (p, i) => 0.2126 * linear(p[i]) + 0.7152 * linear(p[i + 1])
  + 0.0722 * linear(p[i + 2]);

/** { ink, ratio } for RGBA pixels: the ratio is the contrast that all
 * but the worst twentieth of the pixels reach. */
export function inkFor(pixels) {
  const all = [];
  for (let i = 0; i < pixels.length; i += 4) all.push(light(pixels, i));
  all.sort((a, b) => a - b);
  const at = (q) => all[Math.min(all.length - 1, Math.floor(all.length * q))];
  const onWhite = 1.05 / (at(0.95) + 0.05);
  const onBlack = (at(0.05) + 0.05) / 0.05;
  return onWhite > onBlack ? { ink: '#fff', ratio: onWhite }
    : { ink: '#000', ratio: onBlack };
}

/** The source pixels shown under `box` (relative to the view) when a
 * picture covers the view. */
export function coverRegion(picture, view, box) {
  const k = Math.max(view.width / picture.width, view.height / picture.height);
  const left = (view.width - picture.width * k) / 2;
  const top = (view.height - picture.height * k) / 2;
  return { x: (box.x - left) / k, y: (box.y - top) / k,
    width: box.width / k, height: box.height / k };
}

/** Sets the ink of each showing element from `picture` under it. */
export function inkOver(els, pin, picture) {
  const probe = document.createElement('canvas');
  probe.width = probe.height = 32;
  const ctx = probe.getContext('2d', { willReadFrequently: true });
  const view = pin.getBoundingClientRect();
  for (const el of els) {
    if (el.style.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    const part = coverRegion(picture, view, { x: r.x - view.x,
      y: r.y - view.y, width: r.width, height: r.height });
    ctx.drawImage(picture, part.x, part.y, part.width, part.height,
      0, 0, 32, 32);
    const { ink, ratio } = inkFor(ctx.getImageData(0, 0, 32, 32).data);
    el.style.color = ink;
    el.dataset.contrast = ratio.toFixed(2);
  }
}

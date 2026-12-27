// What a part of a page stands on, as it is painted: each of its line boxes
// pictured with its own words made clear, so whatever paints behind it
// counts (a colour, a picture, a shade, a drawn layer).

const CLEAR = ['', ' *', '::before', '::after', ' *::before', ' *::after']
  .map((x) => `[data-mf-ground]${x}`).join(',')
  + '{color:transparent!important;-webkit-text-fill-color:transparent'
  + '!important;text-shadow:none!important;caret-color:transparent!important}';
const styled = new WeakSet();

/** In the page: the picture's colours, or all of it where it is not flat. */
async function pixels(data) {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  const image = await createImageBitmap(new Blob([bytes]));
  const at = new OffscreenCanvas(image.width, image.height).getContext('2d');
  at.drawImage(image, 0, 0);
  const all = at.getImageData(0, 0, image.width, image.height).data;
  // one colour all over is told by it, whatever its size; else every pixel
  const one = all.every((v, i) => v === all[i % 4]);
  return one ? `all ${all.slice(0, 4)}`
    : `${image.width}x${image.height}:${all}`;
}

/** The boxes of `h`'s lines, in whole pixels; undefined where any of them
 * is not wholly on the screen. */
async function lines(page, h) {
  const boxes = await h.evaluate((el) => [...el.getClientRects()]
    .map((r) => [r.left, r.top, r.right, r.bottom]));
  const view = page.viewportSize();
  const clips = boxes.map(([left, top, right, bottom]) => ({
    x: Math.ceil(left), y: Math.ceil(top),
    width: Math.floor(right) - Math.ceil(left),
    height: Math.floor(bottom) - Math.ceil(top) }));
  const whole = clips.every((c) => c.x >= 0 && c.y >= 0 && c.width > 0
    && c.height > 0 && c.x + c.width <= view.width
    && c.y + c.height <= view.height);
  return clips.length && whole ? clips : undefined;
}

/** The painted ground of `h` as it now is; undefined where it cannot all be
 * pictured, and so nothing can be compared. */
export async function groundOf(page, h) {
  const clips = await lines(page, h);
  if (!clips) return undefined;
  if (!styled.has(page)) {
    await page.addStyleTag({ content: CLEAR });
    styled.add(page);
  }
  await h.evaluate((el) => el.setAttribute('data-mf-ground', ''));
  const got = [];
  for (const clip of clips) {
    const shot = await page.screenshot({ animations: 'disabled', clip });
    got.push(await page.evaluate(pixels, shot.toString('base64')));
  }
  await h.evaluate((el) => el.removeAttribute('data-mf-ground'));
  // a part that only wraps onto more of the same ground stands on it
  return new Set(got).size === 1 ? got[0] : got.join('|');
}

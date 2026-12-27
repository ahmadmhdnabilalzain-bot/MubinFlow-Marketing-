// Where two pictures of one view differ (page-seen.mjs): the box around
// every pixel that is not the same, as "x,y WxH".
import fs from 'node:fs';

const url = (file) => `data:image/png;base64,${
  fs.readFileSync(file).toString('base64')}`;

/** In the page: both pictures drawn, and the box of what differs. */
async function box([one, two]) {
  const drawn = async (src) => {
    const i = new Image();
    i.src = src;
    await i.decode();
    const c = new OffscreenCanvas(i.width, i.height).getContext('2d');
    c.drawImage(i, 0, 0);
    return c.getImageData(0, 0, i.width, i.height);
  };
  const [a, b] = [await drawn(one), await drawn(two)];
  if (a.width !== b.width || a.height !== b.height) {
    return `size ${a.width}x${a.height} against ${b.width}x${b.height}`;
  }
  let [left, top, right, bottom] = [a.width, a.height, -1, -1];
  for (let i = 0; i < a.data.length; i += 1) {
    if (a.data[i] === b.data[i]) continue;
    const [x, y] = [(i >> 2) % a.width, Math.floor((i >> 2) / a.width)];
    [left, top] = [Math.min(left, x), Math.min(top, y)];
    [right, bottom] = [Math.max(right, x), Math.max(bottom, y)];
  }
  return right < 0 ? 'the same pixels'
    : `${left},${top} ${right - left + 1}x${bottom - top + 1}`;
}

/** The words for where `one` and `two` differ; '' where neither shows. */
export async function whereDiffers(browser, one, two) {
  if (!one || !two) return '';
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    return ` at ${await page.evaluate(box, [url(one), url(two)])}`;
  } finally { await context.close(); }
}

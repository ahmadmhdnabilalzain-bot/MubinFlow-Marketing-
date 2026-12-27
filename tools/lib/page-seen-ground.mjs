// What a part of a page stands on, as it is painted: its box pictured with
// its own words made clear, so whatever paints behind it counts (a colour,
// a picture, a shade, a drawn layer). And the parts the look cannot walk
// into: a shadow tree holding something to click.

const CLEAR = ['', ' *', '::before', '::after', ' *::before', ' *::after']
  .map((x) => `[data-mf-ground]${x}`).join(',')
  + '{color:transparent!important;-webkit-text-fill-color:transparent'
  + '!important;text-shadow:none!important;caret-color:transparent!important}';
// a ground of this few colours is flat: it is told by its colours alone,
// so parts of other sizes on it are one
const FLAT = 4;
const styled = new WeakSet();

/** In the page: the picture's colours, or all of it where it is not flat. */
async function pixels([data, flat]) {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  const image = await createImageBitmap(new Blob([bytes]));
  const at = new OffscreenCanvas(image.width, image.height).getContext('2d');
  at.drawImage(image, 0, 0);
  const all = at.getImageData(0, 0, image.width, image.height).data;
  const seen = new Set();
  for (let i = 0; i < all.length; i += 4) {
    seen.add(all[i] * 65536 + all[i + 1] * 256 + all[i + 2]);
    if (seen.size > flat) return `${image.width}x${image.height}:${all}`;
  }
  return [...seen].sort((a, b) => a - b).join();
}

/** The painted ground of `h` as it now is; undefined where none of it is
 * on the screen, and so nothing can be compared. */
export async function groundOf(page, h) {
  // its own first line: a wrapped part's whole box holds its neighbours
  const box = await h.evaluate((el) => {
    const r = el.getClientRects()[0];
    return r && { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  const view = page.viewportSize();
  if (!box) return undefined;
  const x = Math.max(0, box.x);
  const y = Math.max(0, box.y);
  const width = Math.min(view.width, box.x + box.width) - x;
  const height = Math.min(view.height, box.y + box.height) - y;
  if (width < 1 || height < 1) return undefined;
  if (!styled.has(page)) {
    await page.addStyleTag({ content: CLEAR });
    styled.add(page);
  }
  await h.evaluate((el) => el.setAttribute('data-mf-ground', ''));
  const shot = await page.screenshot({ animations: 'disabled',
    clip: { x, y, width, height } });
  await h.evaluate((el) => el.removeAttribute('data-mf-ground'));
  return page.evaluate(pixels, [shot.toString('base64'), FLAT]);
}

/** Run in every page before its own scripts: keeps each shadow tree made,
 * closed ones too. */
export const ROOTS = () => {
  const attach = Element.prototype.attachShadow;
  window.mfRoots = [];
  Element.prototype.attachShadow = function keep(how) {
    const root = attach.call(this, how);
    window.mfRoots.push(root);
    return root;
  };
};

/** In the page: the tag holding a shadow tree with something to click, or
 * nothing. */
export function shadowed() {
  const held = (at) => [...at.querySelectorAll('*')]
    .flatMap((el) => (el.shadowRoot
      ? [el.shadowRoot, ...held(el.shadowRoot)] : []));
  return [...(window.mfRoots ?? []), ...held(document)].find((root) =>
    root.querySelector('a[href], button, input, select, textarea, summary, '
      + '[tabindex], [onclick]'))?.host.tagName.toLowerCase();
}

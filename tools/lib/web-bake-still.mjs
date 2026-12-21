// The mockup-still bake (R2B): the order's own picture printed on one
// of the 46 mockup recipes, posed and lit in headless Chromium, and
// written as a PNG with an <img> that needs no script. The design is
// always a file of the order, never a sample.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { register } from 'tsx/esm/api';
import { plainOf } from './web-mounts.mjs';
import { digest } from './web-bake-clip.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  webp: 'image/webp' };
/** The most mockup-still blocks one page may place: each is baked in
 * its own browser, about 6 seconds apiece (as the screen clips). */
export const MOCKUP_STILLS_MAX = 3;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  .replace(/</g, '&lt;');

export async function bakeMockupStill({ props, m, dir, files }) {
  const id = 'mockup-still';
  const rel = String(props.design ?? '').replace(/^\//, '');
  if (!rel || !files.includes(rel)) return { faults: [`${id}: "design" `
    + `must be a file of this order; "${props.design}" is not one`] };
  const mime = MIME[path.extname(rel).slice(1).toLowerCase()];
  if (!mime) return { faults: [`${id}: "design" must be a png, jpg or `
    + `webp picture; "${rel}" is not`] };
  const alt = plainOf(m.inner);
  if (!alt) return { faults: [`${id}: the fallback needs the client's own `
    + 'alt text in a <p>'] };
  register();
  const pkg = path.join(ROOT, 'packages/mockup-studio');
  const { marketingStill } = await import(`${pkg}/src/still.ts`);
  let st;
  try {
    st = marketingStill(props.recipe, props.pose, props.frame,
      props.longEdge);
  } catch (e) {
    return { faults: [`${id}: ${String(e.message)
      .replace(/^mockup-studio: /, '')}`] };
  }
  const src = path.join(dir, rel);
  const { bundle, openPage } = await import(`${pkg}/live/bundle.ts`);
  const { browser, page } = await openPage(await bundle('still.ts'));
  try {
    const url = `data:${mime};base64,${fs.readFileSync(src)
      .toString('base64')}`;
    const out = await page.evaluate(([a, b, c, d, e]) => globalThis.LIVE
      .shoot(a, b, c, d, e), [props.recipe, st.settings, st.width,
      st.height, url]);
    const name = `baked/mockup-still-${crypto.createHash('sha256').update(
      [props.recipe, props.pose, props.frame, props.longEdge,
        digest(src)].join('|')).digest('hex').slice(0, 10)}`;
    fs.mkdirSync(path.join(dir, 'baked'), { recursive: true });
    fs.writeFileSync(path.join(dir, `${name}.png`),
      Buffer.from(out.split(',')[1], 'base64'));
    return { files: [`${name}.png`], html: `<img src="${name}.png" alt="${
      esc(alt)}" width="${st.width}" height="${st.height}" style="`
      + 'max-width:100%;height:auto">' };
  } finally {
    await browser.close();
  }
}

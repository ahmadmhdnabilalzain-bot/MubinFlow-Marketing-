// mockup-screen-clip as a bake (R2B): the order's own screen recording
// played on a posed, lit device in headless Chromium (software WebGL),
// written as an MP4 into the build folder with a poster still. The
// recording must be a file of the order; nothing is a sample.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { register } from 'tsx/esm/api';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  .replace(/</g, '&lt;');

/** A short digest of a file's content: the name of what is baked from
 * it, so two files of one length never share a baked file. */
export const digest = (file) => crypto.createHash('sha256').update(
  fs.readFileSync(file)).digest('hex').slice(0, 10);

/** { html, files, width, height } or { faults }. `words` is the caption. */
export async function bakeMockup({ props, dir, files, words }) {
  const rec = String(props.recording).replace(/^\//, '');
  if (!files.includes(rec)) return { faults: [`mockup-screen-clip: `
    + `"recording" must be a file of this order; "${props.recording}" is `
    + 'not one'] };
  if (!words) return { faults: ['mockup-screen-clip: the fallback needs '
    + 'the client\'s own caption'] };
  register();
  const live = path.join(ROOT, 'packages/mockup-screen/live');
  const { bundle, openPage } = await import(`${live}/bundle.ts`);
  const { pageShoot } = await import(`${live}/driver.ts`);
  const { screenClip } = await import(path.join(ROOT,
    'packages/mockup-screen/src/index.ts'));
  const key = crypto.createHash('sha256').update(`${props.device}|${
    props.longEdge}|${digest(path.join(dir, rec))}`).digest('hex')
    .slice(0, 10);
  const { browser, page } = await openPage(await bundle());
  let root = null;
  try {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'mf-mockup-'));
    const spec = { device: props.device, motion: 'drift', seconds: 3,
      fps: 30, name: `mockup-${key}`, fit: 'top', end: 'hold',
      longEdge: Math.min(props.longEdge, 640) };
    const c = await screenClip(pageShoot(page, props.device, 'top'),
      path.join(dir, rec), spec, { root, orderId: 'build' });
    const name = `baked/mockup-${key}`;
    fs.mkdirSync(path.join(dir, 'baked'), { recursive: true });
    fs.copyFileSync(c.file, path.join(dir, `${name}.mp4`));
    spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', c.file, '-frames:v',
      '1', path.join(dir, `${name}.jpg`)]);
    return { video: true, files: [`${name}.mp4`, `${name}.jpg`],
      html: `<video poster="${name}.jpg" muted loop playsinline `
        + `preload="none" aria-label="${esc(words)}" width="${c.width}" `
        + `height="${c.height}" style="max-width:100%;height:auto">`
        + `<source src="${name}.mp4" type="video/mp4"><p>${esc(words)}`
        + '</p></video>' };
  } finally {
    await browser.close();
    if (root) fs.rmSync(root, { recursive: true, force: true });
  }
}

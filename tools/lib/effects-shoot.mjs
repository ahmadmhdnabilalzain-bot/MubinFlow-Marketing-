// Viewport shots of a live page or one of our demo pages, for the beat
// check (LEDGER 4nh): a desktop still, a phone still and a few frames
// over time, so the judge sees motion as stills. Software WebGL, so the
// frame rate here is a floor, not a phone's. Needs the Chromium of
// packages/site-shaders (playwright-core).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const req = createRequire(new URL(
  '../../packages/site-shaders/package.json', import.meta.url));
const CHROMIUM = ['/opt/pw-browsers/chromium', process.env.CHROMIUM_PATH]
  .filter(Boolean).find((p) => fs.existsSync(p));
export const ARGS = ['--no-sandbox', '--allow-file-access-from-files',
  '--use-gl=angle',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
export const DESKTOP = { width: 1440, height: 900 };
export const PHONE = { width: 390, height: 844 };
export const FRAMES = 3;

export async function launch() {
  if (!CHROMIUM) throw new Error('no Chromium found');
  const { chromium } = req('playwright-core');
  return chromium.launch({ executablePath: CHROMIUM, args: ARGS });
}

/** One view: load, wait, scroll to y, then `FRAMES` frames 700 ms apart
 * (the first is the still). Returns the written file names. */
async function view(browser, o, name, size, phone) {
  const ctx = await browser.newContext({ viewport: size,
    deviceScaleFactor: 1, isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage();
  const files = [];
  try {
    await page.goto(o.url, { waitUntil: 'domcontentloaded',
      timeout: 60000 });
    await page.waitForTimeout(o.waitMs ?? 6000);
    if (o.scrollY) await page.evaluate((y) => window.scrollTo(0, y),
      o.scrollY);
    await page.waitForTimeout(1500);
    const n = phone ? 1 : FRAMES;
    for (let i = 0; i < n; i++) {
      const f = `${name}${i === 0 ? '' : `-t${i}`}.png`;
      await page.screenshot({ path: path.join(o.out, f), timeout: 90000 });
      files.push(f);
      if (i < n - 1) await page.waitForTimeout(700);
    }
  } finally { await ctx.close(); }
  return files;
}

/** { desktop: [..], phone: [..] } written under o.out. */
export async function shoot(o) {
  fs.mkdirSync(o.out, { recursive: true });
  const browser = await launch();
  try {
    return { desktop: await view(browser, o, `${o.key}-desktop`,
      DESKTOP, false),
    phone: await view(browser, o, `${o.key}-phone`, PHONE, true) };
  } finally { await browser.close(); }
}

/** True when every frame is byte for byte the same picture. */
export const allSame = (bufs) => bufs.length > 1
  && bufs.every((b) => Buffer.compare(b, bufs[0]) === 0);

/** Takes `take()` (an array of frame buffers) until the frames are not
 * all the same: a busy machine can freeze a live piece, and a judge
 * must never score a frozen capture as "no motion". Fails loudly after
 * `tries`. */
export async function untilMoving(take, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const bufs = await take();
    if (!allSame(bufs)) return bufs;
  }
  throw new Error(`capture: the frames did not change in ${tries} tries`
    + ' (frozen or busy machine); not judged');
}

const PIECE_CSS = 'nav,.copy,.tag{display:none!important}'
  + 'body{overflow:hidden}.stage{position:fixed!important;inset:0!important;'
  + '-webkit-mask-image:none!important;mask-image:none!important}'
  + '.stage::after{display:none!important}';

/** One piece as `FRAMES` stills 700 ms apart: a rival's (a clip of its
 * page, at the page's own 1440x900) or ours (`ours`: our demo page cut
 * to its stage, at the size of the clip). Files `<key>-<n>.png`. */
export async function shootPiece(o) {
  fs.mkdirSync(o.out, { recursive: true });
  const browser = await launch();
  const size = o.ours ? { width: o.clip.width, height: o.clip.height }
    : DESKTOP;
  const ctx = await browser.newContext({ viewport: size,
    deviceScaleFactor: o.dsf ?? 1 });
  const files = [];
  try {
    const page = await ctx.newPage();
    await page.goto(o.url, { waitUntil: 'domcontentloaded',
      timeout: 60000 });
    if (o.ours) await page.addStyleTag({ content: PIECE_CSS });
    await page.waitForTimeout(o.waitMs ?? 6000);
    if (o.scrollY) await page.evaluate((y) => window.scrollTo(0, y),
      o.scrollY);
    await page.waitForTimeout(1500);
    const take = async () => {
      const bufs = [];
      for (let i = 0; i < FRAMES; i++) {
        bufs.push(await page.screenshot({ timeout: 90000,
          ...(o.ours ? {} : { clip: o.clip }) }));
        if (i < FRAMES - 1) await page.waitForTimeout(700);
      }
      return bufs;
    };
    const bufs = o.ours ? await untilMoving(take) : await take();
    bufs.forEach((b, i) => {
      const f = `${o.key}-${i + 1}.png`;
      fs.writeFileSync(path.join(o.out, f), b);
      files.push(f);
    });
  } finally { await browser.close(); }
  return files;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [url, out, key, y, wait] = process.argv.slice(2);
  if (!url || !out) {
    console.error('usage: effects-shoot.mjs <url> <out> [key] [y] [ms]');
    process.exit(2);
  }
  console.log(JSON.stringify(await shoot({ url, out, key: key ?? 'page',
    scrollY: Number(y ?? 0), waitMs: Number(wait ?? 6000) })));
}

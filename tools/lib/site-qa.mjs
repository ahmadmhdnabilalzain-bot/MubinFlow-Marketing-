// The site QA gate (fix-site-qa): a built page must work, not only look
// right. The page folder is served on this machine and opened in
// headless Chromium at each settled width, as a visitor would. Faults:
// an uncaught or console error; a same-site request that fails or
// answers 4xx/5xx; a control that is under 44 by 44 px, within 8 px of
// another, covered, a dead link or throws when clicked; a form with no
// action and no handler the order supplies (d.handlers); Tab missing a
// control, out of reading order, or with no visible focus; a small
// accessibility read (alt text, names, unique ids, lang); text that
// fails its contrast; a loading screen; moving canvas content with no
// pause control or that ignores reduced motion; and pictures that are
// not the right kind or load at the wrong time (site-qa-more.mjs).
// Free: no model is called.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { launchQuiet }
  from '../../packages/site-look/src/quiet-build.mjs';
import { pageHeight, SITE_WIDTHS }
  from '../../packages/contract/src/site-widths.mjs';
import { CONTROLS, a11yRead, clickAll, focusProbe, readControls,
  readForms, readTraits } from './site-qa-dom.mjs';
import { serve } from './site-qa-serve.mjs';
import { readEdges, readLoader, readPictures, readText }
  from './site-qa-read.mjs';
import { contrastFaults, gapFaults, loaderFaults, motionFaults,
  pictureFaults } from './site-qa-more.mjs';
import { requestWatch } from './site-qa-requests.mjs';
import { motionRead } from './site-qa-motion.mjs';

export const QA_WIDTHS = SITE_WIDTHS;
/** A phone held sideways is 844 wide and only 390 high. */
export const viewportOf = (width) => ({ width,
  height: pageHeight(width, 900) });
export const MIN_TARGET = 44;
const CHROMIUM = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';

/** Faults of the controls read: size, covering and dead links. */
export function controlFaults(controls) {
  const out = [];
  for (const c of controls) {
    if (c.w < MIN_TARGET || c.h < MIN_TARGET) {
      if (!c.inline) out.push(`control too small: ${c.what} is ${c.w} by `
        + `${c.h} px (least ${MIN_TARGET} by ${MIN_TARGET})`);
    }
    if (c.covered) out.push(`control covered: ${c.what} lies under `
      + `${c.coveredBy}`);
    if (c.href !== null && /^(#?|javascript:.*)$/i.test(c.href.trim()))
      out.push(`dead link: ${c.what} has href="${c.href}"`);
    if (!c.frag) out.push(`dead link: ${c.what} points at ${c.href}, `
      + 'which is not on the page');
  }
  return [...out, ...gapFaults(controls)];
}

/** Faults of the forms: each needs an action or a supplied handler. */
export function formFaults(forms, handlers = []) {
  return forms.filter((f) => (!f.action || f.action === '#')
    && !handlers.includes(f.handler)).map((f) => `form without action: `
    + `${f.what} names no action and no handler the order supplies`);
}

/** Tab walks the page: every stop reached, in order, with a focus look. */
async function tabFaults(page, controls) {
  const want = controls.filter((c) => c.tab);
  await page.evaluate(focusProbe, 'snap');
  const seen = [];
  const out = [];
  for (let k = 0; k < want.length + 3; k += 1) {
    await page.keyboard.press('Tab');
    const f = await page.evaluate(focusProbe, 'read');
    if (!f || seen.includes(f.i)) continue;
    if (seen.length && f.i < seen[seen.length - 1]) out.push('keyboard: Tab '
      + `reaches ${controls[f.i].what} out of reading order`);
    seen.push(f.i);
    if (!f.shows) out.push(`keyboard: ${controls[f.i].what} shows no `
      + 'visible focus');
  }
  for (const c of want) if (!seen.includes(c.i)) out.push('keyboard: Tab '
    + `never reaches ${c.what}`);
  return out;
}

/** The same-site link targets that answer an error. */
async function linkFaults(ctx, base, controls, hrefs) {
  const out = [];
  for (const c of controls) {
    const raw = c.href;
    if (!raw || /^(#|mailto:|tel:|javascript:)/i.test(raw)) continue;
    if (!URL.canParse(raw, `${base}/`)) {
      out.push(`dead link: ${c.what} goes to ${raw}, which is no address`);
      continue;
    }
    const url = new URL(raw, `${base}/`);
    if (url.origin !== base) continue;
    url.hash = '';
    if (!hrefs.has(url.href)) hrefs.set(url.href, (await ctx.request
      .get(url.href).catch(() => null))?.status() ?? 0);
    const s = hrefs.get(url.href);
    if (s === 0 || s >= 400) out.push(`dead link: ${c.what} goes to `
      + `${raw}, which answers ${s || 'nothing'}`);
  }
  return out;
}

/** The page's own apple-touch-icon addresses. They are on the site's
 * live address (share-meta, 4sh-93), which this machine does not serve,
 * so the page's own `img-src 'self'` blocks them here and only here. */
export function ownIcons(html) {
  return [...html.matchAll(/<link\b[^>]*\brel="apple-touch-icon"[^>]*>/gi)]
    .map((m) => /\bhref="([^"]+)"/i.exec(m[0])?.[1]).filter(Boolean);
}

/** Whether a console error is only the page's own touch icon blocked by
 * its policy; any other blocked or failing load is still a fault. */
export function isOwnIconBlock(text, icons) {
  return /violates the following Content Security Policy directive: "img-src/
    .test(text) && icons.some((u) => text.includes(`'${u}'`));
}

/** Listeners for errors and failed requests; the fault list they fill. */
function watch(page, base, icons = []) {
  const out = [];
  const here = (u) => u.startsWith(`${base}/`);
  page.on('pageerror', (e) => out.push(`page error: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource/.test(m.text())
      && !isOwnIconBlock(m.text(), icons))
      out.push(`console error: ${m.text()}`);
  });
  page.on('response', (r) => here(r.url()) && r.status() >= 400
    && out.push(`request failed: ${r.url().slice(base.length)} `
    + `answers ${r.status()}`));
  return { out, quiet: requestWatch(page, base, out) };
}

/** From this width the page's grid is narrower than the window, so
 * nothing stands closer to a side than its margin, or WIDE_GUTTER. */
const WIDE = 1440;
const WIDE_GUTTER = 48;

export function gutterFaults({ grid, out }, width) {
  if (width < WIDE) return [];
  const least = Math.min(grid, WIDE_GUTTER);
  return out.filter((e) => e.gap < least).map((e) => `layout: `
    + `${e.what} stands ${e.gap} px from the edge; keep the page's grid `
    + 'margin');
}

/** One width: every check on the page as a visitor meets it. */
async function checkWidth(browser, base, file, width, d, hrefs) {
  const ctx = await browser.newContext({ viewport: viewportOf(width),
    ...(width < 500 ? { isMobile: true } : {}) });
  try {
    const page = await ctx.newPage();
    // `d.root` is the site folder of a page that sits in a subfolder
    const at = path.relative(d.root ?? path.dirname(path.resolve(file)),
      path.resolve(file)).split(path.sep).join('/');
    // the motion read opens pages of its own: it runs beside the rest
    const moved = motionRead(browser, base, at, width);
    moved.catch(() => {}); // thrown where it is awaited, below
    const { out, quiet } = watch(page, base,
      ownIcons(fs.readFileSync(file, 'utf8')));
    await page.goto(`${base}/${at}`,
      { waitUntil: 'domcontentloaded' });
    const early = await page.evaluate(readLoader);
    await page.waitForLoadState('load');
    await page.evaluate(() => document.getAnimations().forEach((a) => {
      try { a.finish(); } catch { /* an endless animation stays */ } }));
    await page.waitForTimeout(150);
    const read = await page.evaluate(readControls, CONTROLS);
    const traits = await page.evaluate(readTraits);
    const controls = read.map((c) => ({ ...c, ...traits[c.i] }));
    const rest = [...controlFaults(controls),
      ...formFaults(await page.evaluate(readForms), d.handlers),
      ...await linkFaults(ctx, base, controls, hrefs),
      ...await tabFaults(page, controls),
      ...(await page.evaluate(a11yRead)).map((x) => `accessibility: ${x}`)];
    // the page is measured at rest: nothing focused by the keyboard walk
    await page.evaluate(() => { document.activeElement?.blur();
      document.getAnimations().forEach((a) => {
        try { a.finish(); } catch { /* an endless animation stays */ } }); });
    const more = [...loaderFaults([...new Set([...early,
      ...await page.evaluate(readLoader)])]),
    ...contrastFaults(await page.evaluate(readText)),
    ...gutterFaults(await page.evaluate(readEdges), width),
    ...pictureFaults(await page.evaluate(readPictures))];
    await page.evaluate(clickAll);
    await page.waitForTimeout(100);
    const m = await moved;
    more.push(...motionFaults(m.normal),
      ...(m.reduced ? motionFaults(m.reduced) : []));
    await quiet(ctx);
    return [...out, ...rest, ...more].map((f) => `${width} px: ${f}`);
  } finally { await ctx.close(); }
}

/** Headless Chromium for the gate and the build's own measuring. */
export function launchQa() {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const exe = process.env.MARKETING_SITE_CHROMIUM
    || (fs.existsSync(CHROMIUM) ? CHROMIUM : undefined);
  return launchQuiet(chromium, { ...(exe ? { executablePath: exe } : {}),
    args: ['--no-sandbox'] });
}

/** The faults of one page file; [] when the page works. */
export async function siteQaFaults(file, d = {}) {
  const site = await serve(d.root
    ?? path.dirname(path.resolve(file)), { posts: d.posts });
  let browser;
  const faults = [];
  const hrefs = new Map();
  try {
    browser = await launchQa();
    for (const width of d.widths ?? QA_WIDTHS)
      faults.push(...await checkWidth(browser, site.origin, file, width, d,
        hrefs));
  } finally { await browser?.close(); await site.close(); }
  return [...new Set(faults)];
}

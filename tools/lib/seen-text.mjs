// Which headlines a visitor does not see on a built page: rendered in a
// browser at the desktop and the phone width, scripts run, scrolled through.
// A headline is seen where its letters stand, as whole words, and the screen
// changes when their paint is taken away.
import { placesOf } from './headline-places.mjs';
import { pictureAtRest } from './page-at-rest.mjs';
import * as inPage from './seen-page.mjs';
import { serve } from './site-qa-serve.mjs';

const LETTER = /[\p{L}\p{N}]/u;
/** Places of one headline tried before it counts as not seen. */
const TRIES = 6;

const capture = (file) => import(new URL(
  `../../packages/web-capture/src/${file}.ts`, import.meta.url).href);

/** Scrolls through to the end and back, so that what is shown on arrival is
 * shown; then the page settles. */
async function settle(page) {
  const { walkInner, slowScroll, toTop } = await capture('scroll');
  await page.waitForLoadState('networkidle', { timeout: 4000 })
    .catch(() => undefined);
  const step = Math.round((page.viewportSize()?.height ?? 800) / 2);
  await walkInner(page, step, 120, 15000);
  await slowScroll(page, { stepPx: step, pauseMs: 120, maxMs: 15000,
    maxHeight: 30000 });
  await toTop(page);
  await page.waitForTimeout(500);
}

async function painted(page, blank, place) {
  const keys = place.filter((g) => LETTER.test(g.c) && g.w > 0)
    .map(({ node, at, c }) => ({ node, at, length: c.length }));
  if (!keys.length) return false;
  await page.evaluate(inPage.scrollToGlyphs, keys);
  // what fades in when it is scrolled to has begun
  await page.waitForTimeout(600);
  const shoot = () => page.screenshot();
  // a clock or a film that never stops is no reason to call words unseen:
  // past the cap the page is taken as it is
  const atRest = () => pictureAtRest(page, shoot).catch((e) => {
    if (!e.unrested) throw e;
    return shoot();
  });
  await atRest();
  if (!await page.evaluate(inPage.boxesAtRest, keys)) return false;
  // the animations are now at their end: the page rests once more
  const before = (await atRest()).toString('base64');
  const boxes = await page.evaluate(inPage.boxesAtRest, keys);
  if (!boxes) return false;
  await page.evaluate(inPage.hideGlyphs, keys);
  const after = (await shoot()).toString('base64');
  await page.evaluate(inPage.showGlyphs);
  const width = await page.evaluate(() => window.innerWidth);
  return blank.evaluate(inPage.allChanged, { before, after, boxes, width });
}

async function seenAt(page, blank, headline) {
  const glyphs = await page.evaluate(inPage.collectGlyphs);
  for (const place of placesOf(glyphs, headline).slice(0, TRIES)) {
    if (await painted(page, blank, place)) return true;
  }
  return false;
}

/** The `headlines` not seen on one page at one width. */
async function missingAt(scene, browser, blank, url, size, headlines) {
  // our own folder on this machine: no politeness wait
  const gate = { wait: async () => undefined };
  const sc = await scene.openPage(browser, { allowLocal: true }, url, size,
    ['127.0.0.1'], gate, 30000);
  try {
    if (sc.status !== 200) return headlines;
    await settle(sc.page);
    const missing = [];
    for (const headline of headlines) {
      if (!await seenAt(sc.page, blank, headline)) missing.push(headline);
    }
    return missing;
  } finally { await sc.context.close().catch(() => undefined); }
}

/** `wanted`: { page ('', 'en/' or 'ar/'): [headline] } of the built folder
 * `dir`. The headlines not seen on their page at both widths. */
export async function unseenIn(dir, wanted) {
  const scene = await capture('scene');
  const site = await serve(dir);
  try {
    const browser = await scene.lockedBrowser({ allowLocal: true });
    try {
      // one load for each page and width, every headline of it read there;
      // the two widths at once
      const of = async (size) => {
        const blank = await browser.browser.newPage();
        const out = [];
        for (const [page, headlines] of Object.entries(wanted)) {
          out.push(...await missingAt(scene, browser, blank,
            `${site.origin}/${page}`, size, headlines));
        }
        return out;
      };
      const both = await Promise.all(['desktop', 'phone'].map(of));
      return [...new Set(both.flat())];
    } finally { await browser.close(); }
  } finally { await site.close(); }
}

// The motion read of the site QA gate (W-WEB-FIX-SITE): the page is
// opened as it is, the visitor's pause control is pressed twice, and
// the page is opened again with reduced motion asked for. Animation
// frames are counted from a wrapper put in before the page's own code.
import path from 'node:path';

const COUNT = () => {
  window.__raf = 0;
  const r = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => { window.__raf += 1; return r(cb); };
};
const done = (page) => page.waitForFunction(() => !window.__mf
  || window.__mf.done, null, { timeout: 12000 }).catch(() => null);
const frames = async (page, ms) => {
  await page.evaluate(() => { window.__raf = 0; });
  await page.waitForTimeout(ms);
  return page.evaluate(() => window.__raf);
};

/** { normal, reduced }: what the page does in each mode. */
export async function motionRead(browser, base, file, width) {
  const url = `${base}/${path.basename(file)}`;
  const open = async (reducedMotion) => {
    const ctx = await browser.newContext({ viewport: { width, height: 900 },
      reducedMotion });
    await ctx.addInitScript(COUNT);
    const page = await ctx.newPage();
    await page.goto(url);
    await done(page);
    return { ctx, page };
  };
  const n = await open('no-preference');
  const normal = { reduced: false };
  try {
    normal.canvases = await n.page.evaluate(() => [...document
      .querySelectorAll('canvas')].filter((c) => c.checkVisibility()
      && c.clientWidth >= 50 && c.clientHeight >= 50).length);
    const btn = n.page.locator('[data-mf-pause]');
    normal.pause = await btn.count() && await btn.isVisible()
      ? await btn.evaluate((b) => ({ w: Math.round(b.getBoundingClientRect()
        .width), h: Math.round(b.getBoundingClientRect().height) })) : null;
    if (normal.pause) {
      normal.liveFrames = await frames(n.page, 400);
      await btn.click();
      normal.heldFrames = await frames(n.page, 400);
      await btn.click();
      // a block may stop itself for a slow frame (its own budget); what
      // the control owes is to let every held frame go again
      normal.resumed = await n.page.evaluate(() => !document
        .documentElement.hasAttribute('data-mf-paused')
        && window.__mfHeld?.() === 0);
    }
  } finally { await n.ctx.close(); }
  if (width < 1000) return { normal };
  const r = await open('reduce');
  try {
    const reduced = { reduced: true,
      pause: await r.page.locator('[data-mf-pause]').count() > 0 };
    reduced.frames = await frames(r.page, 500);
    return { normal, reduced };
  } finally { await r.ctx.close(); }
}

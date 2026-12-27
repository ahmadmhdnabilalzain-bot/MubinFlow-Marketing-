// The text of a built page as a visitor sees it: rendered in a browser at
// the desktop and the phone width, scripts run, hidden words left out.
import { serve } from './site-qa-serve.mjs';

/** Runs in the page. What is not painted for a reader is made invisible,
 * then the browser's own rendered text is read: it joins split mark-up and
 * leaves out what is hidden. Uses browser globals only. */
function readSeen() {
  // a fade on arrival is over by the time a visitor reads
  for (const a of document.getAnimations()) {
    try { a.finish(); } catch { a.cancel(); }
  }
  const all = [document.body, ...document.body.querySelectorAll('*')];
  const gone = new Set();
  const lettered = new Set(); // gradient letters: clear, yet painted
  const rtl = getComputedStyle(document.body).direction === 'rtl';
  const states = all.map((el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const dot = (r.width <= 1 || r.height <= 1) && s.overflow !== 'visible';
    const off = r.width > 0 && (r.right + scrollX <= 0
      || r.bottom + scrollY <= 0 || (rtl && r.left >= innerWidth));
    if (gone.has(el.parentElement) || Number(s.opacity) === 0 || dot
      || off) gone.add(el);
    if (lettered.has(el.parentElement) || s.webkitBackgroundClip === 'text') {
      lettered.add(el);
    }
    const clear = /^rgba\(.*, 0\)$/.test(s.color) && !lettered.has(el);
    const unseen = gone.has(el) || parseFloat(s.fontSize) < 1 || clear;
    return [el, unseen ? 'hidden' : s.visibility];
  });
  for (const [el, v] of states) {
    el.style?.setProperty('visibility', v, 'important');
  }
  return document.body.innerText;
}

const capture = (file) => import(new URL(
  `../../packages/web-capture/src/${file}.ts`, import.meta.url).href);

/** Scrolls through to the end and back, as a reader does, so that what is
 * shown on arrival is shown; then the page settles. */
async function reveal(page) {
  const { walkInner, slowScroll, toTop } = await capture('scroll');
  const step = Math.round((page.viewportSize()?.height ?? 800) / 2);
  await walkInner(page, step, 120, 15000);
  await slowScroll(page, { stepPx: step, pauseMs: 120, maxMs: 15000,
    maxHeight: 30000 });
  await toTop(page);
  await page.waitForTimeout(500);
}

async function readOne(scene, browser, url, size, gate) {
  const sc = await scene.openPage(browser, { allowLocal: true }, url, size,
    ['127.0.0.1'], gate, 30000);
  try {
    if (sc.status !== 200) return '';
    await sc.page.waitForLoadState('networkidle', { timeout: 4000 })
      .catch(() => undefined);
    await reveal(sc.page);
    return await sc.page.evaluate(readSeen);
  } finally { await sc.context.close().catch(() => undefined); }
}

/** For each of `pages` ('', 'en/' or 'ar/') of the built folder `dir`, the seen
 * text at each width: { [page]: [desktop, phone] }. */
export async function seenText(dir, pages) {
  const scene = await capture('scene');
  const site = await serve(dir);
  try {
    const browser = await scene.lockedBrowser({ allowLocal: true });
    try {
      // our own folder on this machine: no politeness wait
      const gate = { wait: async () => undefined };
      const out = {};
      for (const page of pages) {
        out[page] = [];
        for (const size of ['desktop', 'phone']) {
          out[page].push(await readOne(scene, browser,
            `${site.origin}/${page}`, size, gate));
        }
      }
      return out;
    } finally { await browser.close(); }
  } finally { await site.close(); }
}

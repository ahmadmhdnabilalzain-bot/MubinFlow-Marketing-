// What the page check captures: the graphics renderer's name, the list
// of screens of a page, and the frames the browser draws on each.
const DWELL_MS = 1500;
const WIDTH = 320;

/** The name of the graphics renderer; '' when there is none. */
export async function gpuName(browser) {
  const page = await browser.newPage();
  try {
    return await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl');
      const x = gl?.getExtension('WEBGL_debug_renderer_info');
      return x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : '';
    });
  } finally { await page.close(); }
}

export const heightOf = (page) =>
  page.evaluate(() => document.documentElement.scrollHeight);

/** Each screenful held still, then one scroll through the whole page:
 * every screen, however long the page is. */
export async function screens(page) {
  const view = await page.evaluate(() => innerHeight);
  const height = await heightOf(page);
  const n = Math.max(1, Math.ceil(height / view));
  const held = Array.from({ length: n }, (_, i) => ({ kind: 'held',
    y: i * view, name: `screen ${i + 1} of ${n}` }));
  return height > view ? [...held, { kind: 'scroll', y: 0,
    name: 'scrolling', travel: height - view }] : held;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function move(page, s, ms) {
  if (s.kind === 'scroll') {
    // one viewport's height a second, driven frame by frame
    await page.evaluate((travel) => new Promise((done) => {
      const t0 = performance.now();
      const step = (now) => {
        const y = (now - t0) / 1000 * innerHeight;
        window.scrollTo({ top: y, behavior: 'instant' });
        if (y < travel) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    }), s.travel);
    return;
  }
  // a pointer crossing the screen wakes cursor and hover effects
  const { width, height } = page.viewportSize();
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const k = ((Date.now() - t0) % 1000) / 1000;
    await page.mouse.move(width * (0.1 + 0.8 * k), height * 0.5);
    await wait(16);
  }
}

/** The frames drawn while one screen is held or the page scrolls. */
export async function capture(page, s, o = {}) {
  await page.evaluate((y) => window.scrollTo({ top: y,
    behavior: 'instant' }), s.y);
  await wait(400);
  const v = page.viewportSize();
  const height = Math.max(2, Math.round(WIDTH * v.height / v.width / 2) * 2);
  const cdp = await page.context().newCDPSession(page);
  const times = [], frames = [];
  cdp.on('Page.screencastFrame', (f) => {
    times.push(f.metadata.timestamp);
    frames.push(Buffer.from(f.data, 'base64'));
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId })
      .catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70,
    maxWidth: WIDTH, maxHeight: height, everyNthFrame: 1 });
  await move(page, s, o.dwellMs ?? DWELL_MS);
  await cdp.send('Page.stopScreencast');
  await cdp.detach();
  return { times, frames, width: WIDTH, height };
}

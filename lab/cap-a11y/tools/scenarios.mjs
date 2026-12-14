// Shared by shoot.mjs and audit.mjs: every way the page can be viewed.
export const LAUNCH = ['--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
  '--enable-blink-features=PrefersReducedData'];

export const SIZES = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  phone: { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true },
};

// `gl` forces the live scene under software GL so it can be shot.
export const SCENARIOS = {
  full: { path: '/?gl=1', opts: { reducedMotion: 'no-preference' } },
  dark: { path: '/?gl=1', opts: { colorScheme: 'dark' } },
  more: { path: '/?gl=1', opts: { contrast: 'more' } },
  forced: { path: '/?gl=1', opts: { forcedColors: 'active' } },
  reduced: { path: '/', opts: { reducedMotion: 'reduce' } },
  lite: { path: '/', opts: {}, saveData: true },
  rdata: { path: '/', opts: {}, reduceData: true },
};

// Save-Data cannot be emulated by Playwright; stub the hint instead.
export const SAVE_DATA = `Object.defineProperty(navigator, 'connection',
  { value: { saveData: true, effectiveType: '4g',
    addEventListener() {} } });`;

export async function open(browser, base, scenario, size) {
  const sc = SCENARIOS[scenario];
  const ctx = await browser.newContext({ ...SIZES[size], ...sc.opts });
  if (sc.saveData) await ctx.addInitScript(SAVE_DATA);
  const bytes = { html: 0, css: 0, js: 0, img: 0, other: 0 };
  ctx.on('response', async (r) => {
    try {
      const len = Number(r.headers()['content-length']
        || (await r.body()).length);
      const t = r.headers()['content-type'] || '';
      const k = ['html', 'css', 'javascript', 'image'].find(
        (x) => t.includes(x));
      bytes[{ javascript: 'js', image: 'img' }[k] || k || 'other'] += len;
    } catch { /* redirects have no body */ }
  });
  const page = await ctx.newPage();
  if (sc.reduceData) { // needs --enable-blink-features=PrefersReducedData
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setEmulatedMedia', { features: [
      { name: 'prefers-reduced-data', value: 'reduce' }] });
  }
  page.on('pageerror', (e) => console.log(scenario, size, 'ERR', e.message));
  await page.goto(base + sc.path, { waitUntil: 'load' });
  return { ctx, page, bytes };
}

// Scroll through the page so every reveal has fired.
export async function scrollThrough(page) {
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 500) {
    await page.evaluate((v) => scrollTo(0, v), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => scrollTo(0, 0));
}

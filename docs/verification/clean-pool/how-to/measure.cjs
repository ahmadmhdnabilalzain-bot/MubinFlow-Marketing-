const { chromium } = require('playwright');
const probes = require('./probes.cjs');
const SIZES = { desktop: { width: 1440, height: 900 },
  phone: { width: 390, height: 844 } };
const paint = (p) => p.evaluate(() => Math.round(performance
  .getEntriesByName('first-contentful-paint')[0]?.startTime));
async function one(browser, base, work, size, page) {
  const phone = size === 'phone';
  const ctx = await browser.newContext({ viewport: SIZES[size],
    hasTouch: phone, isMobile: phone });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  try {
    await p.goto(`${base}${page}.html`);
    await p.waitForTimeout(400);
    const fcp = await paint(p);
    const got = await probes[page](p);
    console.log(size, page, JSON.stringify({ fcp, ...got }));
    await p.screenshot({ path: `${work}/${page}-${size}.png` });
  } catch (e) {
    errors.push(e.message);
  }
  await ctx.close();
  if (errors.length) console.log('FAIL', size, page, errors);
  return errors.length ? 1 : 0;
}
// first content on a slow phone line: 1.6 Mbit/s down, 150 ms away
async function slow(browser, base, page) {
  const ctx = await browser.newContext({ viewport: SIZES.phone });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Network.emulateNetworkConditions', { offline: false,
    latency: 150, downloadThroughput: 200000, uploadThroughput: 93750 });
  await p.goto(`${base}${page}.html`);
  await p.waitForTimeout(3000);
  console.log('slow-line', page, 'first content ms', await paint(p));
  await ctx.close();
}
module.exports = async (server, work) => {
  await new Promise((done) => server.listen(0, done));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader',
      '--autoplay-policy=no-user-gesture-required'] });
  let failed = 0;
  for (const size of Object.keys(SIZES)) {
    for (const page of Object.keys(probes)) {
      failed += await one(browser, base, work, size, page);
    }
  }
  for (const page of ['states', 'film']) await slow(browser, base, page);
  await browser.close();
  server.close();
  console.log('failed pages:', failed);
  process.exitCode = failed ? 1 : 0;
};

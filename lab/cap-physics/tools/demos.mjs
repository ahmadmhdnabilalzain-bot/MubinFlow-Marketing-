// One scripted capture per demo. Each writes into shots/.
const OUT = new URL('../shots/', import.meta.url).pathname;
const shot = (page, f) => page.screenshot({ path: OUT + f });
const ready = (page) => page.waitForFunction(() => window.__ready, null,
  { timeout: 60000 });

async function pile(page, v, base) {
  await page.goto(`${base}/01-pile.html?tier=high&manual=1`);
  await ready(page);
  await page.evaluate(() => window.__phys.advance(6));
  await page.waitForTimeout(300);
  console.log(v, 'pile', await page.evaluate(() => ({
    bodies: window.__phys.bodies(), awake: window.__phys.awake(),
    ms: window.__phys.stats().ms })));
  await shot(page, `01-pile-${v}-settled.png`);
}

// Real mouse: grab the top object, fling it up and right, release.
async function pileThrow(page, v, base) {
  if (v === 'm') return;
  await page.goto(`${base}/01-pile.html?tier=high&manual=1`);
  await ready(page);
  await page.evaluate(() => window.__phys.advance(6));
  const [x, y] = await page.evaluate(() => window.__phys.topItem());
  await page.evaluate(() => window.__phys.wake());
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i += 1) {
    await page.mouse.move(x + i * 70, y - i * 45);
    await page.waitForTimeout(40);
  }
  await shot(page, '01-pile-d-drag.png');
  await page.mouse.up();
  await page.waitForTimeout(500);
  await shot(page, '01-pile-d-thrown.png');
  await page.waitForTimeout(9000);
  console.log('after throw awake', await page.evaluate(
    () => window.__phys.awake()));
  await shot(page, '01-pile-d-rested.png');
}

export const DEMOS = { pile, pileThrow };

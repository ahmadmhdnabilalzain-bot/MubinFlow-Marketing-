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

async function repel(page, v, base) {
  await page.goto(`${base}/02-repel.html?tier=high&manual=1`);
  await ready(page);
  await page.evaluate(() => window.__phys.advance(1));
  await shot(page, `02-repel-${v}-home.png`);
  // Hold the pointer inside the cluster, step, shoot, release, settle.
  await page.evaluate(() => {
    const { view } = window.__phys;
    const wide = view.w > 700;
    window.__phys.pointer(wide ? view.hw * 0.4 : 0,
      wide ? 0 : -view.hh * 0.38);
    window.__phys.field().ptr.vx = 6;
    window.__phys.advance(0.7);
  });
  await shot(page, `02-repel-${v}-pushed.png`);
  const s = await page.evaluate(() => {
    window.__phys.pointer(0, 0, false);
    const t = [];
    for (let i = 0; i < 6; i += 1) {
      window.__phys.advance(1);
      t.push(window.__phys.awake());
    }
    return { awakePerSecond: t.join(' '), ms: window.__phys.stats().ms };
  });
  console.log(v, 'repel after release', s);
  await shot(page, `02-repel-${v}-settled.png`);
}
Object.assign(DEMOS, { repel });

async function magnetic(page, v, base) {
  await page.goto(`${base}/03-magnetic.html`);
  await ready(page);
  if (v === 'm') { await shot(page, '03-magnetic-m-touch.png'); return; }
  const b = page.locator('.btn.mag').first();
  const r = await b.boundingBox();
  await page.mouse.move(r.x + r.width + 40, r.y + r.height / 2 - 30,
    { steps: 8 });
  await page.waitForTimeout(700);
  await shot(page, '03-magnetic-d-pulled.png');
  console.log('pulled transform', await b.evaluate((e) => e.style.transform));
  await page.mouse.move(900, 700, { steps: 8 });
  await page.waitForTimeout(900);
  console.log('released transform', await b.evaluate((e) => e.style.transform));
  await page.mouse.move(260, 640, { steps: 5 });
  await page.waitForTimeout(500);
  await shot(page, '03-magnetic-d-tile.png');
  await page.mouse.move(5, 5);
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  await page.waitForTimeout(400);
  await shot(page, '03-magnetic-d-focus.png');
}
Object.assign(DEMOS, { magnetic });

async function cards(page, v, base) {
  await page.goto(`${base}/04-cards.html?manual=1`);
  await ready(page);
  await page.waitForFunction(() => window.__cards.ready);
  await page.evaluate(() => document.getElementById('grid')
    .scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  for (const [i, t] of [0.15, 0.3, 0.3, 0.4, 0.6, 3].entries()) {
    await page.evaluate((s) => window.__cards.advance(s), t);
    await shot(page, `04-cards-${v}-f${i}.png`);
  }
  console.log(v, 'transforms cleared', await page.evaluate(() =>
    [...document.querySelectorAll('.card')].every((c) => !c.style.transform)));
}
Object.assign(DEMOS, { cards });

async function bench(page, v, base) {
  if (v === 'm') return;
  await page.goto(`${base}/05-bench.html`);
  await ready(page);
  console.log(JSON.stringify(await page.evaluate(() => window.__bench)));
}
Object.assign(DEMOS, { bench });

// Low tiers: poster path (no GL) and reduced motion on the live demos.
async function lowtier(page, v, base) {
  await page.goto(`${base}/01-pile.html?tier=poster`);
  await page.waitForTimeout(800);
  await shot(page, `01-pile-${v}-poster.png`);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}/01-pile.html?tier=high`);
  await ready(page);
  await page.waitForTimeout(500);
  await shot(page, `01-pile-${v}-reduced.png`);
  await page.goto(`${base}/04-cards.html`);
  await ready(page);
  await page.evaluate(() => document.getElementById('grid')
    .scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  await shot(page, `04-cards-${v}-reduced.png`);
}
Object.assign(DEMOS, { lowtier });

async function inertia(page, v, base) {
  await page.goto(`${base}/06-inertia.html`);
  await ready(page);
  await page.waitForTimeout(400);
  await shot(page, `06-inertia-${v}-rest.jpg`.replace('.jpg', '.png'));
  const log = [];
  if (v === 'd') await page.mouse.move(900, 300, { steps: 6 });
  for (let i = 0; i < 14; i += 1) {
    await page.mouse.wheel(0, 260);
    await page.waitForTimeout(40);
    log.push(await page.evaluate(() => window.__inertia.state));
    if (i === 8) await shot(page, `06-inertia-${v}-moving.png`);
  }
  const peak = Math.max(...log.map((s) => Math.abs(s.skew)));
  await page.waitForTimeout(250);
  const lags = [];
  for (let i = 0; i < 10; i += 1) {
    lags.push(await page.evaluate(() => window.__inertia.state.lag));
    await page.waitForTimeout(110);
  }
  console.log(v, 'peak skew deg', peak.toFixed(2), 'lag px',
    lags.map((x) => x.toFixed(0)).join(' '));
  await shot(page, `06-inertia-${v}-settled.png`);
  // Hidden tab: the loop must stop and restart.
  const r = await page.evaluate(async () => {
    const set = (h) => {
      Object.defineProperty(document, "hidden",
        { value: h, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    };
    set(true); const a = window.__inertia.loop.running;
    set(false); const b = window.__inertia.loop.running;
    return { whileHidden: a, afterShow: b };
  });
  console.log(v, 'visibility', JSON.stringify(r));
}
Object.assign(DEMOS, { inertia });

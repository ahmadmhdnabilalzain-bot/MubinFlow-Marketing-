// What the hand does in each demo, and what is read off the page.
const wait = (p, ms) => p.waitForTimeout(ms);
const style = (p, sel, prop) => p.$eval(sel,
  (e, k) => getComputedStyle(e).getPropertyValue(k), prop);

async function down(p, to, steps = 24) {
  for (let i = 1; i <= steps; i += 1) {
    await p.evaluate((y) => scrollTo(0, y), (to * i) / steps);
    await wait(p, 70);
  }
}
const end = (p) => p.evaluate(() => document.body.scrollHeight - innerHeight);

export const ACTS = {
  async css(p) {
    await wait(p, 1600);
    return { translate: await style(p, '.card', 'translate') };
  },
  async scroll(p) {
    const e = await end(p);
    await down(p, e);
    const full = await style(p, '.bar', 'scale');
    await down(p, 0, 12);
    return { barAtEnd: full, barAtTop: await style(p, '.bar', 'scale') };
  },
  async view(p) {
    await wait(p, 500);
    await p.click('#t');
    await wait(p, 900);
    await p.click('a');
    await wait(p, 900);
    const url = p.url().split('/').pop();
    await p.click('a');
    await wait(p, 900);
    return { went: url, back: p.url().split('/').pop() };
  },
  async waapi(p) {
    const first = () => p.$eval('li', (e) => e.textContent);
    await wait(p, 400);
    await p.click('#s');
    await wait(p, 200);
    await p.click('#s'); // pressed again mid-move
    await wait(p, 900);
    const desc = await first();
    await p.click('#s');
    await wait(p, 900);
    return { afterTwo: desc, afterThree: await first() };
  },
  async svg(p) {
    await wait(p, 2000);
    await p.click('#b');
    await wait(p, 900);
    return { d: (await p.getAttribute('#m', 'd')).slice(0, 30),
      offset: await style(p, '.draw', 'stroke-dashoffset') };
  },
  async canvas(p) {
    await wait(p, 600);
    const px = () => p.$eval('canvas', (c) => [...c.getContext('2d')
      .getImageData(c.width / 2, c.height / 2, 1, 1).data].join());
    const a = await px();
    await down(p, await end(p));
    const b = await px();
    await down(p, 0, 12);
    return { top: a, bottom: b, back: await px() };
  },
  async motion(p) {
    await wait(p, 2200);
    const n = await p.textContent('#n');
    await down(p, await end(p));
    return { n, late: await style(p, '#late', 'opacity') };
  },
  async react(p) {
    await wait(p, 500);
    await p.click('#add');
    await wait(p, 800);
    await p.click('li:nth-child(2) button');
    await wait(p, 800);
    const c = await p.locator('.chip').boundingBox();
    await p.mouse.move(c.x + 30, c.y + 30);
    await p.mouse.down();
    for (let i = 1; i <= 6; i += 1) {
      await p.mouse.move(c.x + 30 + i * 40, c.y + 30 + i * 10);
      await wait(p, 30);
    }
    await p.mouse.up();
    await wait(p, 1200);
    const d = await p.locator('.chip').boundingBox();
    return { rows: await p.locator('li').count(),
      moved: Math.round(d.x - c.x) };
  },
  async letters(p) {
    await wait(p, 2200);
    return p.$$eval('h2', (l) => ({ widths: l.map((h) => Math.round(
      [...h.children].reduce((s, c) => s + c.getBoundingClientRect().width,
        0))), labels: l.map((h) => h.getAttribute('aria-label').length) }));
  },
  async drag(p) {
    const s = await p.locator('#s').boundingBox();
    const y = s.y + 80;
    await wait(p, 400);
    await p.mouse.move(s.x + s.width * 0.9, y);
    await p.mouse.down();
    for (let i = 1; i <= 5; i += 1) {
      await p.mouse.move(s.x + s.width * 0.9 - i * s.width * 0.1, y);
      await wait(p, 25);
    }
    const at = await p.$eval('#s', (e) => e.scrollLeft);
    await p.mouse.up();
    await wait(p, 1500);
    return { atRelease: at, atRest: await p.$eval('#s', (e) => e.scrollLeft) };
  },
  async number(p) {
    await wait(p, 400);
    await p.$eval('#m', (e) => e.scrollIntoView({ block: 'center' }));
    await wait(p, 500);
    const mid = await style(p, '#m', '--n');
    await wait(p, 1200);
    return { mid, end: await style(p, '#m', '--n') };
  },
  async three(p) {
    await wait(p, 900);
    await p.click('#b');
    await wait(p, 1500);
    await p.click('#a');
    await wait(p, 1500);
    return { pressed: await p.getAttribute('#a', 'aria-pressed') };
  },
  async film(p) {
    await wait(p, 1200);
    const early = await p.locator('.cue.on').count();
    await wait(p, 3500);
    return { early, end: await p.locator('.cue.on').count() };
  },
};

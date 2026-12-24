// What each scene is asked to show. A screenshot is kept for the eye.
const ready = (p, name) => p.waitForFunction((n) => window[n], name);
const shot = (p, file, tag = '') => p.screenshot({
  path: `${file}${tag}.png` });
module.exports = {
  turn: async (p, base, file) => {
    await p.goto(`${base}turn.html`);
    await ready(p, 'done');
    await p.waitForTimeout(1500);
    await shot(p, file);
    const size = p.viewportSize();
    const first = await p.evaluate(() => window.turn);
    await p.mouse.move(size.width / 2, size.height / 2);
    const picked = await p.evaluate(() => window.picked);
    await p.mouse.down();
    await p.mouse.move(size.width / 2 + 120, size.height / 2, { steps: 6 });
    await p.mouse.up();
    await p.waitForTimeout(2500);
    const coasted = await p.evaluate(() => window.turn);
    await shot(p, file, '-turned');
    await p.focus('canvas');
    await p.keyboard.press('ArrowRight');
    const keyed = await p.evaluate(() => window.turn);
    const info = await p.evaluate(() => window.done());
    const after = await p.evaluate(() => window.free());
    return { picked, from: +first.toFixed(2), coasted: +coasted.toFixed(2),
      keyed: +keyed.toFixed(2), ...info, afterDispose: after };
  },
  glass: async (p, base, file) => {
    await p.goto(`${base}glass.html`);
    await ready(p, 'done');
    await p.waitForTimeout(2000);
    await shot(p, file);
    return p.evaluate(() => window.done());
  },
  night: async (p, base, file) => {
    const out = {};
    for (const q of ['', '?plain']) {
      await p.goto(`${base}night.html${q}`);
      await ready(p, 'cost');
      await p.waitForTimeout(2000);
      await shot(p, file, q ? '-nobloom' : '');
      out[q ? 'plain' : 'bloom'] = await p.evaluate(() => window.cost());
    }
    return out;
  },
  cloth: async (p, base, file) => {
    await p.goto(`${base}cloth.html`);
    await ready(p, 'done');
    await p.waitForTimeout(2000);
    await shot(p, file);
    return p.evaluate(() => window.done());
  },
  arabic: async (p, base, file) => {
    await p.goto(`${base}arabic.html`);
    await ready(p, 'done');
    await p.waitForTimeout(1500);
    await shot(p, file);
    return p.evaluate(() => window.done());
  },
  gpu: async (p, base, file) => {
    await p.goto(`${base}gpu.html?still&webgl`);
    await ready(p, 'done');
    for (const v of [0.45, 1]) {
      await p.evaluate((n) => window.at(n), v);
      await p.waitForTimeout(1500);
      await shot(p, file, `-${v * 100}`);
    }
    return p.evaluate(() => window.done());
  },
  // no WebGL at all: the words and a picture's place must remain
  noWebgl: async (p, base, file) => {
    await p.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    const quiet = [];
    p.removeAllListeners('console');
    p.on('console', (m) => quiet.push(m.text()));
    await p.goto(`${base}turn.html`);
    await p.getByText('A picture of the camera').waitFor();
    await shot(p, file);
    return { said: true, logged: quiet.length > 0 };
  },
  calm: async (p, base) => {
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.goto(`${base}scroll.html`);
    await ready(p, 'done');
    await p.evaluate(() => scrollTo(0, innerHeight));
    await p.waitForTimeout(800);
    return p.evaluate(() => ({ ...window.state,
      pageHeights: +(document.body.scrollHeight / innerHeight).toFixed(2) }));
  },
  dusk: async (p, base, file) => {
    await p.goto(`${base}dusk.html`);
    await ready(p, 'done');
    const out = {};
    for (const [k, v] of [['day', 0], ['night', 1.5], ['back', 0]]) {
      await p.evaluate((s) => scrollTo(0, s * innerHeight), v);
      await p.waitForTimeout(1800);
      out[k] = await p.evaluate(() => window.level);
      if (k !== 'back') await shot(p, file, `-${k}`);
    }
    return { ...out, ...await p.evaluate(() => window.done()) };
  },
  room: async (p, base, file) => {
    const out = {};
    for (const [k, q, at] of [['bad', '?bad', 0], ['open', '', 0],
      ['place', '', 1.1], ['drawers', '', 2.4], ['ar', '?ar', 0]]) {
      await p.goto(`${base}room.html${q}`);
      await ready(p, 'done');
      await p.evaluate((n) => scrollTo(0, n * innerHeight), at);
      await p.waitForTimeout(3000);
      await shot(p, file, `-${k}`);
      out[k] = await p.evaluate(() => window.done());
    }
    return out;
  },
  compare: async (p, base, file) => {
    await p.goto(`${base}compare.html`);
    await p.waitForTimeout(20000);
    await shot(p, file);
    return { frames: p.frames().length - 1 };
  },
  scroll: async (p, base, file) => {
    await p.goto(`${base}scroll.html`);
    await ready(p, 'done');
    const out = {};
    for (const [k, v] of [['start', 0], ['half', 1.1], ['cut', 1.65],
      ['end', 2.2], ['back', 0]]) {
      await p.evaluate((s) => scrollTo(0, s * innerHeight), v);
      await p.waitForTimeout(1500);
      out[k] = await p.evaluate(() => window.state);
      if (k !== 'back') await shot(p, file, `-${k}`);
    }
    return out;
  },
};

// What is measured on each page.
const frames = (p) => p.evaluate(() => new Promise((done) => {
  let n = 0;
  const t0 = performance.now();
  (function f(t) {
    scrollTo(0, (n % 60) * 20);
    n += 1;
    if (t - t0 < 2000) requestAnimationFrame(f);
    else done(Math.round(n / ((t - t0) / 1000)));
  })(t0);
}));
const scrollTo_ = async (p, screens) => {
  await p.evaluate((v) => scrollTo(0, v * innerHeight), screens);
  await p.waitForTimeout(100);
};
module.exports = {
  'scroll-scene': async (p) => {
    const at = async (screens) => {
      await scrollTo_(p, screens);
      return p.$eval('.track', (e) => e.style.getPropertyValue('--p'));
    };
    return { top: await at(0), mid: await at(1), end: await at(2),
      back: await at(1), top2: await at(0), fps: await frames(p) };
  },
  'clip-grow': async (p) => {
    const clip = () => p.$eval('.over',
      (e) => getComputedStyle(e).clipPath);
    const out = {};
    for (const [k, v] of [['start', 0], ['mid', 0.75], ['end', 1.5]]) {
      await scrollTo_(p, v);
      out[k] = await clip();
    }
    out.fps = await frames(p);
    out.corners = {};
    for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1440, 900],
      [1920, 1080]]) {
      await p.setViewportSize({ width: w, height: h });
      await scrollTo_(p, 1.5);
      out.corners[`${w}x${h}`] = await p.evaluate(() => [[1, 1],
        [innerWidth - 2, 1], [1, innerHeight - 2],
        [innerWidth - 2, innerHeight - 2]].filter(([x, y]) => document
        .elementFromPoint(x, y)?.closest('.over')).length);
    }
    await p.emulateMedia({ reducedMotion: 'reduce' });
    out.reduced = await clip();
    return out;
  },
  'panel-walk': async (p) => {
    await p.evaluate(() => addEventListener('pageswap', (e) =>
      sessionStorage.setItem('vt', String(!!e.viewTransition))));
    const t = Date.now();
    await p.click('a.plate');
    await p.waitForURL('**/panel-page.html');
    const out = { url: p.url().split('/').pop(), ms: Date.now() - t,
      transition: await p.evaluate(() => sessionStorage.getItem('vt')) };
    await p.goBack();
    out.back = p.url().split('/').pop();
    return out;
  },
  states: async (p) => {
    const box = (s) => p.$eval(s, (e) => {
      const r = e.getBoundingClientRect();
      const size = getComputedStyle(e).fontSize;
      return `${Math.round(r.width)}x${Math.round(r.height)} ${size}`;
    });
    const out = { h1: await box('h1'), h2: await box('h2'),
      body: await box('#empty'), input: await box('input'),
      button: await box('button') };
    await p.keyboard.press('Tab');
    out.focus = await p.$eval(':focus',
      (e) => getComputedStyle(e).outlineWidth);
    await p.click('button');
    out.error = await p.textContent('#e');
    await p.fill('input', '050 123 4567');
    await p.click('button');
    out.busy = await p.textContent('button');
    out.sideways = await p.evaluate(() =>
      document.documentElement.scrollWidth - innerWidth);
    return out;
  },
  arabic: (p) => p.evaluate(async () => {
    await document.fonts.ready;
    const s = (q) => getComputedStyle(document.querySelector(q));
    const x = (q) => Math.round(document.querySelector(q)
      .getBoundingClientRect().left);
    return { h1: `${s('h1').fontSize}/${s('h1').lineHeight}`,
      body: `${s('p').fontSize}/${s('p').lineHeight}`,
      linkLeft: x('.row a'), numberLeft: x('.row span'),
      font: document.fonts.check('16px "Plex Arabic"', 'ا'),
      sideways: document.documentElement.scrollWidth - innerWidth };
  }),
  film: async (p) => {
    await p.waitForTimeout(2500);
    const out = await p.$eval('video', (v) => ({
      src: v.currentSrc.split('/').pop(), muted: v.muted,
      playing: !v.paused, size: `${v.videoWidth}x${v.videoHeight}`,
      seconds: v.duration }));
    await p.click('button');
    out.mutedAfterPress = await p.$eval('video', (v) => v.muted);
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.reload();
    out.reducedSrc = await p.$eval('video', (v) => v.currentSrc);
    return out;
  },
  entrances: async (p) => {
    const op = () => p.$$eval('.in', (l) => l.map((e) => +getComputedStyle(e)
      .opacity));
    const out = { atStart: await op() };
    const time = async (screens) => {
      await scrollTo_(p, screens);
      await p.waitForTimeout(700);
      return p.$eval('video', (v) => +v.currentTime.toFixed(2));
    };
    out.scrubStart = await time(2);
    out.scrubMid = await time(3);
    out.scrubBack = await time(2);
    await time(3);
    const vw = (await p.viewportSize()).width;
    const before = await p.$eval('video', (v) => v.currentTime);
    await p.mouse.move(vw * 0.3, 300);
    await p.mouse.down();
    for (let i = 1; i <= 6; i += 1) {
      await p.mouse.move(vw * (0.3 + i * 0.05), 300);
      await p.waitForTimeout(120);
    }
    await p.mouse.up();
    out.dragMoved = +((await p.$eval('video', (v) => v.currentTime)) - before)
      .toFixed(2);
    await time(2);
    out.afterJump = await op();
    await scrollTo_(p, 1);
    await p.waitForTimeout(900);
    out.scrolledBack = await op();
    out.columns = await p.$eval('.grid', (e) =>
      getComputedStyle(e).gridTemplateColumns.split(' ').length);
    const off = await p.context().browser().newContext(
      { javaScriptEnabled: false });
    const q = await off.newPage();
    await q.goto(p.url());
    out.noScript = await q.$$eval('.in', (l) => l.map((e) =>
      +getComputedStyle(e).opacity));
    await off.close();
    return out;
  },
  'move-panels': async (p) => {
    const read = () => p.$$eval('.panel', (l) => l.map((e) => {
      const m = new DOMMatrix(getComputedStyle(e).transform);
      const deg = 180 / Math.PI;
      const ry = Math.round(Math.asin(-m.m13 / Math.hypot(m.m11, m.m12,
        m.m13)) * deg);
      return `ry${ry} z${Math.round(m.m43)} rx${Math.round(Math.asin(-m.m32 /
        Math.hypot(m.m31, m.m32, m.m33)) * deg * -1)} s${Math.round(
        Math.hypot(m.m11, m.m12, m.m13) * 100) / 100} o${getComputedStyle(e)
        .opacity}`;
    }));
    await p.reload();
    await p.waitForTimeout(120);
    const out = { early: await read() };
    await p.waitForTimeout(1500);
    out.rest = await read();
    if ((await p.viewportSize()).width > 600) {
      await p.mouse.move(1400, 880);
      await p.waitForTimeout(400);
      out.lean = (await read())[1];
      await p.hover('.panel:nth-child(1)');
      await p.waitForTimeout(1200);
      out.hover = await read();
    }
    await p.click('.panel:nth-child(2)');
    await p.waitForURL('**/panel-page.html');
    out.walkedTo = p.url().split('/').pop();
    return out;
  },
  'move-dive': async (p) => {
    const at = async (screens) => {
      await scrollTo_(p, screens);
      return p.evaluate(() => {
        const s = document.querySelector('.stage');
        const m = document.querySelector('.mark').getBoundingClientRect();
        return { cloud: +s.style.getPropertyValue('--c'),
          rooms: [...document.querySelectorAll('.room')].map((r) =>
            (r.style.visibility === 'visible' ? 1 : 0)).join(''),
          mark: `${Math.round(m.left)},${Math.round(m.top)}` };
      });
    };
    const out = { a: await at(0), between: await at(0.75), b: await at(1.5),
      c: await at(3), back: await at(0) };
    out.fps = await frames(p);
    await p.click('button[data-to=b]');
    out.state = await p.$eval('.object', (e) => e.dataset.state);
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.reload();
    out.calmStage = await p.$eval('.stage',
      (e) => getComputedStyle(e).position);
    return out;
  },
  model: async (p) => {
    await p.waitForFunction(() => window.info, null, { timeout: 60000 });
    const box = await p.$eval('canvas', (e) => e.getBoundingClientRect()
      .toJSON());
    const y = box.height / 2;
    await p.mouse.move(box.width * 0.3, y);
    await p.mouse.down();
    await p.mouse.move(box.width * 0.6, y, { steps: 8 });
    await p.mouse.up();
    const released = await p.evaluate(() => window.turn);
    await p.waitForTimeout(2500);
    const settled = await p.evaluate(() => window.turn);
    const out = await p.evaluate(() => window.info);
    out.released = +released.toFixed(2);
    out.coastsTo = +settled.toFixed(2);
    await p.route('**/bottle.glb', (route) => route.abort());
    const failures = [];
    p.removeAllListeners('pageerror');
    p.on('pageerror', (e) => failures.push(e.message));
    await p.reload();
    await p.waitForTimeout(1500);
    out.posterWhenModelFails = await p.$eval('.stage img',
      (e) => !e.hidden);
    out.failureReported = failures.length > 0;
    await p.unroute('**/bottle.glb');
    await p.reload();
    await p.waitForFunction(() => window.info, null, { timeout: 60000 });
    return out;
  },
};

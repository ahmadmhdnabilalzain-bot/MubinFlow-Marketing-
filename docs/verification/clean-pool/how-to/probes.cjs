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
  model: async (p) => {
    await p.waitForFunction(() => window.info, null, { timeout: 60000 });
    await p.mouse.move(10, 100);
    await p.waitForTimeout(1500);
    const out = await p.evaluate(() => window.info);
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

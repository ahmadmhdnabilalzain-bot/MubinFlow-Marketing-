// The built page is tried as a visitor would try it: every behaviour of
// the plan is done in a real browser and must be seen to happen (a press
// that does nothing, no way back, no answer to the pointer, motion under
// reduced motion, a phone tap that goes nowhere: each fails). Frames of
// the target are compared; the page's own idle movement is measured
// first, so an ambient loop never passes for an answer. The frame-rate
// floor is low on purpose: a headless browser draws in software.
import { createRequire } from 'node:module';
import path from 'node:path';
import { launchQa } from './site-qa.mjs';
import { serve } from './site-qa-serve.mjs';

const sharp = createRequire(new URL('../../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true,
  isMobile: true };
const SETTLE = 900;
const CHANGE = 0.02;
const MOVE = 0.004;
export const FPS_FLOOR = 10;

/** The share of pixels that differ between two frames. */
export async function diff(a, b) {
  const raw = (x) => sharp(x).resize(160, 100, { fit: 'fill' })
    .removeAlpha().raw().toBuffer();
  const [p, q] = await Promise.all([raw(a), raw(b)]);
  let n = 0;
  for (let i = 0; i < p.length; i += 3) {
    if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1])
      + Math.abs(p[i + 2] - q[i + 2]) > 36) n += 1;
  }
  return n / (p.length / 3);
}

/** The target's box inside the window, or null when it is not seen. */
async function boxOf(page, target) {
  const box = await page.locator(target).first().boundingBox({ timeout: 2000 })
    .catch((e) => {
      if (e.name === 'TimeoutError') return null;
      throw e;
    });
  if (!box) return null;
  const { width, height } = page.viewportSize();
  const x = Math.max(0, box.x), y = Math.max(0, box.y);
  const w = Math.min(width, box.x + box.width) - x;
  const h = Math.min(height, box.y + box.height) - y;
  return w > 4 && h > 4 ? { x, y, width: w, height: h } : null;
}

/** A frame of the target where it now stands, or null. */
async function frame(page, target) {
  const box = await boxOf(page, target);
  return box ? page.screenshot({ clip: box }) : null;
}

/** The page at rest: { rest, idle, url }. */
async function rest(page, target) {
  // not scrollIntoViewIfNeeded: a target that drifts never "settles"
  await page.locator(target).first().evaluate((e) => e.scrollIntoView(
    { block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(SETTLE);
  const one = await frame(page, target);
  await page.waitForTimeout(SETTLE);
  const two = await frame(page, target);
  return { rest: two, idle: one && two ? await diff(one, two) : 1,
    url: page.url() };
}

const centre = async (page, target) => {
  const b = await boxOf(page, target);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, b };
};

/** True when what followed an act answers the behaviour's `expect`. */
async function answered(page, b, was, least) {
  await page.waitForTimeout(SETTLE);
  if (b.expect === 'address') return page.url() !== was.url;
  const now = await frame(page, b.target);
  if (!now) return page.url() !== was.url;
  return (await diff(was.rest, now)) > was.idle * 1.5 + least;
}

/** The base an act is judged against: taken with the pointer (or the
 * focus) already there, so that a hover or a focus ring is no answer. */
async function based(page, b, was) {
  await page.waitForTimeout(SETTLE);
  return { ...was, rest: await frame(page, b.target) };
}

async function hover(page, target, was, b) {
  const c = await centre(page, target);
  await page.mouse.move(c.x, c.y);
  return { c, base: await based(page, b, was) };
}

/** Tabs to the target; false when the keyboard cannot reach it. */
async function focus(page, target) {
  for (let i = 0; i < 60; i += 1) {
    await page.keyboard.press('Tab');
    if (await page.evaluate((s) => Boolean(document.activeElement
      ?.closest(s)), target)) return true;
  }
  return false;
}

async function back(page, b, was) {
  const { c, base } = await hover(page, b.target, was, b);
  await page.mouse.click(c.x, c.y);
  if (!await answered(page, { ...b, expect: 'change' }, base, CHANGE)
    && page.url() === was.url) return 'the press before "back" does nothing';
  if (page.url() !== was.url) await page.goBack();
  else await page.keyboard.press('Escape');
  // a trip back takes its time: looked at until it is there, or given up
  for (let i = 0; i < 6; i += 1) {
    await page.waitForTimeout(SETTLE);
    const now = await frame(page, b.target);
    // restored: as it was before the press, hovered or not
    if (now && page.url() === was.url) {
      const least = was.idle * 1.5 + CHANGE;
      for (const before of [base.rest, was.rest]) {
        if (await diff(before, now) <= least) return true;
      }
    }
  }
  return 'no way back';
}

const ACTS = {
  back,
  async pointer(page, b, was) {
    const c = await centre(page, b.target);
    await page.mouse.move(c.b.x + 4, c.b.y + 4);
    const base = await based(page, b, was);
    await page.mouse.move(c.x + c.b.width / 4, c.y, { steps: 8 });
    return await answered(page, b, base, MOVE) || 'no answer to the pointer';
  },
  async press(page, b, was) {
    const { c, base } = await hover(page, b.target, was, b);
    await page.mouse.click(c.x, c.y);
    return await answered(page, b, base, CHANGE) || 'a press that does nothing';
  },
  async scroll(page, b, was) {
    await page.mouse.wheel(0, 700);
    return await answered(page, b, was, MOVE) || 'no answer to the scroll';
  },
  async key(page, b, was) {
    if (!await focus(page, b.target)) return 'the keyboard cannot reach it';
    const base = await based(page, b, was);
    await page.keyboard.press('Enter');
    return await answered(page, b, base, CHANGE) || 'Enter does nothing';
  },
  async phone(page, b, was) {
    const c = await centre(page, b.target);
    await page.touchscreen.tap(c.x, c.y);
    return await answered(page, b, was, CHANGE) || 'a phone tap does nothing';
  },
  async reduced(page, b, was) {
    return was.idle <= MOVE || 'it moves under reduced motion';
  },
};

const optionsOf = (trigger) => (trigger === 'phone' ? PHONE
  : trigger === 'reduced' ? { ...DESK, reducedMotion: 'reduce' } : DESK);

/** Tries one behaviour on a fresh page; a fault text or null. */
async function tried(browser, url, b) {
  const context = await browser.newContext(optionsOf(b.trigger));
  const page = await context.newPage();
  const errors = [], away = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (!/^(data|blob):/.test(r.url()) && new URL(r.url()).origin
      !== new URL(url).origin) away.push(r.url());
  });
  try {
    await page.goto(url, { waitUntil: 'load' });
    if (!await page.locator(b.target).first().count()) {
      return `${b.id} (${b.trigger}): ${b.target} is not on the page`;
    }
    const was = await rest(page, b.target);
    if (!was.rest) return `${b.id} (${b.trigger}): ${b.target} is not seen`;
    const got = await ACTS[b.trigger](page, b, was);
    const bad = [...got === true ? [] : [got], ...errors.map((e) =>
      `page error: ${e}`), ...away.map((u) => `an outside address: ${u}`)];
    return bad.length ? `${b.id} (${b.trigger}): ${bad.join('; ')}` : null;
  } finally { await context.close(); }
}

/** Frames drawn in a second, and the KB the page loads. */
async function measured(browser, url, options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const sizes = [];
  // counted off the network record: a body is gone once the page has
  // left for the next one, as an entered opening does
  page.on('requestfinished', (req) => {
    sizes.push(req.sizes().then((s) => s.responseBodySize));
  });
  await page.goto(url, { waitUntil: 'networkidle' });
  const fps = await page.evaluate(() => new Promise((done) => {
    let n = 0;
    const t0 = performance.now();
    const tick = (t) => {
      n += 1;
      if (t - t0 < 1000) requestAnimationFrame(tick);
      else done(Math.round(n * 1000 / (t - t0)));
    };
    requestAnimationFrame(tick);
  }));
  const bytes = (await Promise.all(sizes)).reduce((a, b) => a + b, 0);
  await context.close();
  return { fps, kb: Math.round(bytes / 1024) };
}

/** Why the built page does not do what the plan says; [] when it does.
 * `file`: the page's file; `plan`: the interaction plan. */
export async function interactionFaults(file, plan, d = {}) {
  const dir = d.root ?? path.dirname(path.resolve(file));
  const site = await serve(dir);
  const url = `${site.origin}/${path.relative(dir, path.resolve(file))
    .split(path.sep).join('/')}`;
  let browser;
  try {
    browser = await (d.launch ?? launchQa)();
    const faults = [];
    for (const b of plan.behaviours) {
      const f = await tried(browser, url, b);
      if (f) faults.push(f);
    }
    for (const [name, o] of [['desktop', DESK], ['phone', PHONE]]) {
      const m = await measured(browser, url, o);
      if (m.fps < FPS_FLOOR) faults.push(`${name}: ${m.fps} frames a second`);
      if (m.kb > plan.plan.weightKb) {
        faults.push(`${name}: loads ${m.kb} KB, the plan allows ${
          plan.plan.weightKb}`);
      }
    }
    for (const n of plan.needsModule ?? []) {
      faults.push(`no ready part does "${n.what}": the builder cannot yet `
        + 'write its own module (our team, not the client)');
    }
    return faults.map((f) => `interaction: ${f}`);
  } finally {
    await browser?.close();
    await site.close();
  }
}

// The four scroll blocks reach a page through the assembler: each works
// over the mount's own children. Refusals and browser facts below fail
// when a block is not wired in (registry, catalogue or check).
import test, { keep, launch } from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from './lib/web-assemble.mjs';
import { blockPage, build, HKIDS, KIDS, plainPage, serve, WORDS }
  from './live/parity-scroll/kit.mjs';

const chrome = fs.existsSync(process.env.CHROMIUM_PATH
  ?? '/opt/pw-browsers/chromium');
const IDS = { 'scroll-pin': [{}, KIDS], 'scroll-hscroll': [{}, KIDS],
  'clip-reveal': [{ kind: 'circle' }, KIDS], marquee: [{}, WORDS] };
const faults = async (id, props, kids) => String((await assemble(
  blockPage(id, props, kids), { dir: fs.mkdtempSync('/tmp/wsbt-'),
    files: [] })).faults ?? '');

test('a mount with no children is refused, naming the rule', async () => {
  for (const id of Object.keys(IDS)) {
    assert.match(await faults(id, IDS[id][0], 'Only words'),
      /must hold .* child elements \(0 found\)/, id);
  }
  assert.match(await faults('scroll-hscroll', {}, '<p>One card</p>'),
    /at least 2 children/);
});

test('a wrong prop is refused and a full set is placed', async () => {
  assert.match(await faults('clip-reveal', { kind: 'zig' }, KIDS),
    /not one of the listed values/);
  assert.match(await faults('marquee', { speed: 90 }, WORDS), /not allowed/);
  for (const [id, [props, kids]] of Object.entries(IDS)) {
    assert.equal(await faults(id, props, kids), '', id);
  }
  assert.match(await faults('scroll-pin', { steps: true }, KIDS.repeat(4)),
    /at most 8 children/);
});

async function open(id, props, kids, o = {}) {
  const b = await build(id, props, kids);
  assert.equal(b.r.ok, true, String(b.r.faults));
  const srv = keep(await serve(b.dir, b.r.html));
  const req = createRequire(path.resolve('packages/site-runtime/'
    + 'package.json'));
  const { chromium } = req('playwright-core');
  const { findChromium } = await import(
    '../packages/site-look/src/chromium.ts');
  const browser = await launch(chromium, {
    executablePath: await findChromium() });
  const ctx = await browser.newContext({ viewport: { width: 1440,
    height: 800 }, ...o });
  const pg = await ctx.newPage(); pg.errs = [];
  pg.on('console', (m) => {
    if (m.type() === 'error') pg.errs.push(m.text());
  });
  pg.on('pageerror', (e) => pg.errs.push(String(e)));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  if (o.javaScriptEnabled !== false) {
    await pg.waitForFunction('window.__mf && window.__mf.done');
  }
  pg.close2 = async () => { await browser.close(); srv.close(); };
  return pg;
}
const height = (pg) => pg.evaluate(() => document.documentElement
  .scrollHeight);

test('with the script off the page is the page as written',
  { skip: !chrome }, async () => {
    for (const [id, [props, kids]] of Object.entries(IDS)) {
      const off = await open(id, props, kids, { javaScriptEnabled: false });
      const plain = await open('scroll-pin', {}, kids,
        { javaScriptEnabled: false });
      await plain.setContent(plainPage(kids));
      assert.equal(await height(off), await height(plain), id);
      await off.close2(); await plain.close2();
    }
  });

test('pin: the pinned element holds its place; steps are reachable '
  + 'by keyboard and never trap it', { skip: !chrome }, async () => {
  const pg = await open('scroll-pin', { steps: true }, KIDS);
  const probe = () => pg.evaluate(() => {
    const h = document.querySelector('#blk'), i = h.firstElementChild;
    return { top: Math.round(i.getBoundingClientRect().top),
      hostTop: Math.round(h.getBoundingClientRect().top),
      pin: Number(h.style.getPropertyValue('--pin')),
      op: [...i.children].map((k) => Number(k.style.opacity)) };
  });
  await pg.evaluate(() => scrollTo(0, document.querySelector('#blk')
    .getBoundingClientRect().top + scrollY + 200));
  await pg.waitForTimeout(150);
  const a = await probe();
  await pg.evaluate(() => scrollTo(0, scrollY + 800));
  await pg.waitForTimeout(150);
  const b = await probe();
  assert.ok(a.hostTop < 0 && b.hostTop < a.hostTop, 'the page moved on');
  assert.equal(a.top, 0); assert.equal(b.top, 0, 'the pinned part stays');
  assert.ok(b.pin > a.pin && b.pin < 1, JSON.stringify([a.pin, b.pin]));
  assert.ok(b.op[1] > a.op[1] || b.op[2] > a.op[2], 'children appear');
  // keyboard: from the link before the block, Tab through to the link
  // after it; each link in the block is visible when it holds focus
  await pg.evaluate(() => scrollTo(0, 0));
  await pg.focus('a[href="/before"]');
  const seen = [];
  for (let i = 0; i < 8; i++) {
    await pg.keyboard.press('Tab');
    await pg.waitForTimeout(80);
    seen.push(await pg.evaluate(() => {
      const a = document.activeElement;
      const k = a.closest('#blk > div > *');
      return { href: a.getAttribute('href'),
        op: k ? Number(k.style.opacity) : null };
    }));
    if (seen.at(-1).href === '/after') break;
  }
  assert.deepEqual(seen.map((s) => s.href), ['/menu-0', '/menu-1',
    '/menu-2', '/after']);
  for (const s of seen.slice(0, 3)) assert.ok(s.op > 0.5, 'focus is seen');
  assert.deepEqual(pg.errs, []);
  await pg.close2();
});

test('hscroll slides a track on a desktop and is a swipe row on a '
  + 'phone and under reduced motion', { skip: !chrome }, async () => {
  const d = await open('scroll-hscroll', {}, HKIDS);
  await d.evaluate(() => scrollTo(0, document.querySelector('#blk')
    .getBoundingClientRect().top + scrollY + 300));
  await d.waitForTimeout(200);
  const moved = await d.evaluate(() => document.querySelector('#blk > div > '
    + 'div').style.transform);
  assert.match(moved, /translate3d\(-[1-9][\d.]*px/);
  await d.close2();
  for (const o of [{ reducedMotion: 'reduce' }, { viewport: { width: 390,
    height: 800 }, hasTouch: true, isMobile: true }]) {
    const p = await open('scroll-hscroll', {}, HKIDS, o);
    const f = await p.evaluate(() => {
      const v = document.querySelector('#blk > div');
      return { x: getComputedStyle(v).overflowX,
        tf: v.firstElementChild.style.transform,
        wide: document.documentElement.scrollWidth
          <= document.documentElement.clientWidth };
    });
    assert.equal(f.x, 'auto'); assert.equal(f.tf, ''); assert.ok(f.wide);
    await p.close2();
  }
});

test('marquee runs, and stops under reduced motion', { skip: !chrome },
async () => {
  const live = await open('marquee', {}, WORDS);
  const run = await live.evaluate(() => ({
    anims: document.getAnimations().length,
    clones: document.querySelectorAll('#blk [aria-hidden="true"]').length }));
  assert.equal(run.anims, 1); assert.ok(run.clones >= 8);
  // a visible, labelled, keyboard-reachable button stops it, and the
  // pointer leaving or focus moving on does not start it again
  const btn = live.locator('#blk > button');
  assert.equal(await btn.count(), 1);
  assert.equal(await btn.getAttribute('aria-label'), 'Pause moving text');
  assert.ok(await btn.isVisible());
  await live.focus('a[href="/before"]');
  await live.keyboard.press('Tab');
  assert.equal(await live.evaluate(() => document.activeElement.tagName),
    'BUTTON');
  await live.keyboard.press('Enter');
  const state = () => live.evaluate(() => document.getAnimations()
    .map((a) => a.playState));
  assert.deepEqual(await state(), ['paused']);
  assert.equal(await btn.getAttribute('aria-label'), 'Play moving text');
  await live.mouse.move(5, 5); await live.mouse.move(700, 300);
  await live.mouse.move(5, 5); await live.waitForTimeout(150);
  assert.deepEqual(await state(), ['paused']);
  await live.keyboard.press('Enter');
  assert.deepEqual(await state(), ['running']);
  await live.close2();
  const still = await open('marquee', {}, WORDS, { reducedMotion: 'reduce' });
  const st = await still.evaluate(() => ({
    anims: document.getAnimations().length,
    clones: document.querySelectorAll('#blk [aria-hidden="true"]').length,
    x: getComputedStyle(document.querySelector('#blk > div')).overflowX }));
  assert.equal(st.anims, 0); assert.equal(st.clones, 0);
  assert.equal(await still.locator('#blk > button').count(), 0,
    'nothing moves, so nothing to stop');
  assert.equal(st.x, 'auto');
  await still.close2();
});

test('clip-reveal uncovers children on scroll and leaves them all '
  + 'shown under reduced motion', { skip: !chrome }, async () => {
  const live = await open('clip-reveal', {}, KIDS.repeat(1));
  const first = await live.evaluate(() => [...document.querySelector('#blk')
    .children].map((k) => k.style.clipPath));
  assert.ok(first.every((c) => c.startsWith('inset(100%')), first.join());
  await live.evaluate(() => document.querySelector('#blk').scrollIntoView());
  await live.waitForTimeout(1500);
  const after = await live.evaluate(() => [...document.querySelector('#blk')
    .children].map((k) => k.style.clipPath));
  assert.deepEqual(after, ['', '', '']);
  await live.close2();
  const still = await open('clip-reveal', {}, KIDS, { reducedMotion:
    'reduce' });
  const s = await still.evaluate(() => [...document.querySelector('#blk')
    .children].map((k) => k.style.clipPath));
  assert.deepEqual(s, ['', '', '']);
  await still.close2();
});

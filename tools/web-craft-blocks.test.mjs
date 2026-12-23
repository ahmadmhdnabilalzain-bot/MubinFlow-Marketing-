// The craft blocks (LEDGER 4yk): every one is listed and described,
// mounts at three widths in both directions, moves when asked, stands
// still under reduced motion, reads without script, has a keyboard path,
// passes the owner's bans, and is refused over the wrong markup.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { build, serve } from './live/web-craft/kit.mjs';
import { INNER } from './live/web-craft/inner.mjs';
import { ACT } from './live/web-craft/act.mjs';
import test, { keep, launch } from './lib/web-browser-testkit.mjs';
import { catalogue, schemaTools } from './lib/web-mounts.mjs';
import { placeable } from './lib/web-assemble.mjs';
import { scanText } from './check-ui-bans.mjs';
import { CRAFT, CRAFT_BLOCKS } from './lib/web-craft.mjs';
import { craftFaults, RULES } from './lib/web-runtime/craft/checks.mjs';

const { findChromium } = await import(
  '../packages/site-look/src/chromium.ts');
const exe = findChromium();
const skip = exe ? false : 'no Chromium here';
const { chromium } = createRequire(path.resolve(
  'packages/site-runtime/package.json'))('playwright-core');
// CRAFT_ONLY=id,id narrows the browser tests while working
const IDS = process.env.CRAFT_ONLY?.split(',') ?? CRAFT.map((d) => d.id);
let browser;

async function open(id, lang = 'en', width = 1440, o = {}) {
  const b = await build(id, lang, lang === 'ar' ? 'dark' : 'light');
  assert.equal(b.r.ok, true, JSON.stringify(b.r.faults));
  const srv = keep(await serve(b.dir, b.r.html));
  browser ??= await launch(chromium, { executablePath: exe });
  const ctx = await browser.newContext({ viewport: { width, height: 844 },
    ...o });
  const pg = await ctx.newPage(); pg.errs = [];
  pg.on('pageerror', (e) => pg.errs.push(String(e)));
  pg.on('console', (m) => m.type() === 'error' && pg.errs.push(m.text()));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  if (o.javaScriptEnabled !== false) {
    await pg.waitForFunction('window.__mf && window.__mf.done');
  }
  return pg;
}

test('craft: each is listed, placeable, described in full', async () => {
  const { checkDescriptor } = await schemaTools();
  assert.deepEqual(CRAFT_BLOCKS.flatMap(checkDescriptor), []);
  const listed = placeable(catalogue()).map((d) => d.id);
  for (const d of CRAFT) {
    assert.ok(listed.includes(d.id), d.id);
    assert.match(d.what, /Use when: .+ Not when: .+/, d.id);
    assert.ok(d.hint && INNER[d.id] && ACT[d.id] && RULES[d.id], d.id);
  }
});

test('craft: planted: each refuses an empty mount, in words', () => {
  for (const d of CRAFT) {
    const out = craftFaults(d, '', '<div>');
    assert.ok(out.length, d.id);
    assert.match(out[0], new RegExp(`^${d.id}: the mount `));
  }
});

test('craft: the sources pass the bans, and a planted ban is caught', () => {
  const dir = 'tools/lib/web-runtime/craft';
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.ts'))) {
    const text = fs.readFileSync(path.join(dir, f), 'utf8');
    assert.deepEqual(scanText(`${dir}/${f}`, text), [], f);
  }
  assert.ok(scanText('x.css', 'h2{font-family:Arial}').length);
});

test('craft: mounts at three widths both ways, nothing spills', { skip },
  async () => {
    for (const id of IDS) {
      for (const lang of ['en', 'ar']) {
        for (const w of [390, 768, 1440]) {
          const pg = await open(id, lang, w);
          const at = `${id} ${lang} ${w}`;
          assert.equal(await pg.locator('#blk').getAttribute(
            'data-mf-state'), 'mounted', at);
          const box = await pg.locator('#blk').boundingBox();
          assert.ok(box.height > 30 && box.width > 100, `${at} blank`);
          assert.ok(await pg.evaluate(() => document.documentElement
            .scrollWidth <= innerWidth), `${at} spills sideways`);
          assert.deepEqual(pg.errs, [], at);
          await pg.context().close();
        }
      }
    }
  });

test('craft: each changes what is seen when used', { skip }, async () => {
  for (const id of IDS) {
    const pg = await open(id);
    const before = await pg.screenshot();
    await ACT[id](pg);
    await pg.waitForTimeout(900);
    assert.ok(!before.equals(await pg.screenshot()), `${id} did nothing`);
    assert.deepEqual(pg.errs, [], id);
    await pg.context().close();
  }
});

test('craft: what moves by itself gets the shared pause control, and '
  + 'it holds', { skip }, async () => {
  const pg = await open('countdown-tiles');
  const seconds = () => pg.locator('#blk b').last().textContent();
  await pg.locator('[data-mf-pause]').click();
  const at = await seconds();
  await pg.waitForTimeout(2200);
  assert.equal(await seconds(), at);
  await pg.locator('[data-mf-pause]').click();
  await pg.waitForFunction((t) => [...document.querySelectorAll('#blk b')]
    .at(-1).textContent !== t, at);
  await pg.context().close();
});

test('craft: reduced motion leaves nothing running', { skip }, async () => {
  for (const id of IDS) {
    const pg = await open(id, 'ar', 390, { reducedMotion: 'reduce' });
    await ACT[id](pg);
    await pg.waitForTimeout(150);
    const running = await pg.evaluate(() => document.getAnimations()
      .filter((a) => a.playState === 'running').length);
    assert.equal(running, 0, id);
    await pg.context().close();
  }
});

test('craft: the words are on the page without script', { skip },
  async () => {
    for (const id of IDS) {
      const pg = await open(id, 'en', 390, { javaScriptEnabled: false });
      const seen = await pg.locator('#blk').evaluate((e) => e.textContent
        + [...e.querySelectorAll('img')].map((i) => i.alt).join(' '));
      assert.match(seen, /Morning|Sample|Stone|Long|2027/, id);
      await pg.context().close();
    }
  });

test('craft: a keyboard reaches something to work in each', { skip },
  async () => {
    for (const id of IDS) {
      const pg = await open(id);
      await pg.keyboard.press('Tab');
      const inside = await pg.evaluate(() => !!document.activeElement
        // a clock has nothing to work but the shared pause control
        ?.closest('#blk, [data-mf-pause]'));
      assert.ok(inside, id);
      await pg.context().close();
    }
  });

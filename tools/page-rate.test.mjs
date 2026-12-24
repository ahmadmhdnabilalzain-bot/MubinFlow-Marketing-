// Rule 5ai on built pages, with planted faults. The renderer probe is
// replaced here (there may be no graphics card where tests run); the
// real probe is tested for holding.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { judgePage } from './lib/frame-rate.mjs';
import { measureSite, pageRateProblems } from './lib/page-rate.mjs';
import { capture, screens } from './lib/page-rate-capture.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'page-rate-'));
after(() => fs.rmSync(root, { recursive: true, force: true }));
const site = (name, script, above = '') => {
  const dir = path.join(root, name);
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html><meta '
    + 'name="viewport" content="width=device-width"><body style="margin:0">'
    + `${above}<div id="b" style="width:120px;height:120px;background:#000">`
    + `</div><script>const b=document.getElementById('b');let x=0;${script}`
    + '</script></body>');
  return dir;
};
const MOVE = 'const step=()=>{x=(x+4)%240;b.style.marginLeft=x+"px"};';
const SMOOTH = `${MOVE}const f=()=>{step();requestAnimationFrame(f)};f()`;
const SLOW = `${MOVE}setInterval(step,50)`;
const gpu = async () => 'Test GPU';
const run = (dir) => measureSite(dir, { gpu, dwellMs: 1500 });

test('without a graphics card the delivery is held, never passed',
  async () => {
    const dir = site('none', SMOOTH);
    for (const name of ['', 'Google SwiftShader', 'llvmpipe (LLVM)']) {
      const r = await measureSite(dir, { gpu: async () => name });
      assert.equal(r.held, true);
      assert.equal(r.ok, false);
      assert.match(r.faults[0], /not measured on a graphics card/);
    }
    assert.match((await pageRateProblems(path.join(root, 'absent')))[0],
      /not measured/);
  });

test('a page that moves at 60 passes on both profiles', async () => {
  const r = await run(site('smooth', SMOOTH));
  assert.deepEqual(r.faults, []);
  assert.deepEqual([...new Set(r.rows.map((x) => x.profile))],
    ['desktop', 'phone']);
  assert.ok(r.rows.every((x) => x.slowestNewFps >= 28.5), 'it was judged');
});

test('planted: a page moving 20 times a second is refused', async () => {
  const r = await run(site('slow', SLOW));
  assert.equal(r.ok, false);
  assert.match(r.faults.join(), /new frames a second/);
});

test('planted: slow only below the first screen', async () => {
  const r = await run(site('below', SLOW,
    '<div style="height:200vh"></div>'));
  assert.match(r.faults.join(), /screen 3 of 3: [\d.]+ new frames/);
  assert.doesNotMatch(r.faults.join(), /screen 1 of 3/);
});

test('planted: slow on a phone only', async () => {
  const r = await run(site('phone', `${MOVE}if(innerWidth<600){setInterval(`
    + 'step,50)}else{const f=()=>{step();requestAnimationFrame(f)};f()}'));
  assert.ok(r.faults.length > 0);
  assert.ok(r.faults.every((f) => f.includes(' on phone,')), r.faults[0]);
});

test('planted: over 60 frames a second', () => {
  const times = Array.from({ length: 240 }, (_, i) => i / 120);
  const r = judgePage(times, times.map(() => 500));
  assert.match(r.faults.join(), /at most 60/);
});

test('one bunch of frames on a busy machine is not a faster page', () => {
  const times = Array.from({ length: 180 }, (_, i) => i / 60);
  // two frames held back and handed over with the next second's
  const bunched = [...times, 1.001, 1.002].sort((a, b) => a - b);
  const r = judgePage(bunched, bunched.map(() => 500));
  assert.doesNotMatch(r.faults.join(), /at most 60/);
});

test('a page of 45 screens is held and scrolled to its end', async () => {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 200,
      height: 100 } });
    await page.setContent('<body style="margin:0"><div '
      + 'style="height:4500px"></div>');
    const list = await screens(page);
    assert.equal(list.filter((s) => s.kind === 'held').length, 45);
    await capture(page, list.at(-1), {});
    assert.equal(await page.evaluate(() => scrollY), 4400);
  } finally { await browser.close(); }
});

test('planted: a page that grows while measured is refused', async () => {
  const r = await run(site('grows', 'addEventListener("scroll",()=>{const '
    + 'd=document.createElement("div");d.style.height="100vh";'
    + 'document.body.append(d)})', '<div style="height:150vh"></div>'));
  assert.equal(r.ok, false);
  assert.match(r.faults.join(), /grew while it was measured/);
});

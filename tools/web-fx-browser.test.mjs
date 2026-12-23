// The fx blocks in a real browser (W-CAPC-WIRE, LEDGER 4kg, 4vy): every
// block mounts from data-mf-block and data-mf-props at 390 and 1440 px
// with no console error, draws frames where it has a canvas, keeps its
// words for reduced motion and for no script, and the camera opens only
// on the visitor's own press. Skipped (said so) when there is no browser.
import test from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import { build, browse, tmpRoot } from './live/web-capc-wire/browse.mjs';

let chromium = null;
try {
  chromium = await (await import('../packages/site-look/src/chromium.ts'))
    .findChromium();
} catch { chromium = null; }
const CANVAS = ['bg-liquid', 'bg-retro', 'electric', 'text-gl',
  'webcam-grid'];

test('every fx block mounts in Chromium at 390 and 1440', {
  skip: chromium ? false : 'no Chromium here', timeout: 280000 },
async () => {
  const rows = await browse(await build(tmpRoot()), chromium);
  for (const r of rows) {
    const at = `${r.page} ${r.w} ${r.mode}`;
    assert.deepEqual(r.errs, [], `${at}: console errors`);
    for (const m of r.mounts) {
      assert.ok(m.text.length > 0 || m.id === 'cursor-image',
        `${at}: ${m.id} shows no words`);
      if (r.mode === 'no-script') continue;
      assert.equal(m.state, 'mounted', `${at}: ${m.id} ${m.state} ${m.why}`);
      if (CANVAS.includes(m.id) && r.mode === 'normal') {
        assert.ok(m.canvases > 0, `${at}: ${m.id} drew no canvas`);
      }
    }
    const draws = r.mounts.some((m) => CANVAS.includes(m.id));
    if (r.mode === 'normal' && draws) {
      assert.ok(r.draws > 0, `${at}: nothing drawn`);
    }
  }
  const cam = rows.filter((r) => r.cam);
  assert.ok(cam.length >= 2, 'the camera test ran');
  for (const r of cam) {
    assert.equal(r.cam.before, 0, 'the camera opened without a press');
    assert.equal(r.cam.after, 1, 'a real press asks for the camera once');
  }
});

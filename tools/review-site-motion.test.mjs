// Review of the website motion step (LEDGER 5bb): what code holds about
// the made film, its first frame and made 3D.
// No paid call.
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { motionMaker } from './lib/website-motion-maker.mjs';
import { openGate } from './lib/pre-make.mjs';
import { planFromRecords } from './lib/rich-media-record.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'review-motion-'));
const write = (dir, name, text) => {
  const f = path.join(dir, name);
  fs.writeFileSync(f, text);
  return f;
};

const PAGE = '<video poster="s-still.jpg" preload="none" controls>'
  + '<source data-src="s-phone.mp4" media="(max-width: 767px)">'
  + '<source data-src="s.mp4"></video><script>for (const s of '
  + "document.querySelectorAll('[data-src]')) s.src = s.dataset.src;"
  + '</script>';

/** An order with one motion record, and a build holding `keep` of it. */
function built(page, keep = ['s.mp4', 's-phone.mp4', 's-still.jpg']) {
  const made = temp();
  const dir = temp();
  const files = ['s.mp4', 's-phone.mp4', 's-still.jpg']
    .map((n) => write(made, n, `bytes of ${n}`));
  for (const n of keep) write(dir, n, `bytes of ${n}`);
  write(dir, 'index.html', page);
  const order = { motion: { motion: 'film' }, records: [
    { artifact: 'website-design', kind: 'make', richMedia: {
      routes: [{ kind: 'film', why: 'w' }],
      references: ['https://example.com/'] } },
    { artifact: 'website-motion', kind: 'make', files }] };
  return planFromRecords(order, dir).problems.join('\n');
}

test('a build places the film with its phone file and still', () => {
  assert.equal(built(PAGE), '');
  assert.match(built(PAGE, ['s.mp4', 's-still.jpg']), /s-phone\.mp4/);
  assert.match(built(PAGE, ['s.mp4', 's-phone.mp4']), /s-still\.jpg/);
});

test('a film that is only in the folder, or misplaced, is refused', () => {
  for (const [page, why] of [['<p>no film</p>', /no <video>/],
    [PAGE.replace(' poster="s-still.jpg"', ''), /still as its poster/],
    [PAGE.replace('preload="none"', ''), /preload="none"/],
    [PAGE.replace(' controls', ' autoplay'), /controls.*autoplay|autoplay/],
    [PAGE.replace(' media="(max-width: 767px)"', ''), /phone file/],
    [PAGE.replace(/<script>.*<\/script>/, ''), /nothing loads/]]) {
    assert.match(built(page), why, page);
  }
});

const ctx = (order) => {
  const file = write(temp(), 'order.json', JSON.stringify(order));
  return { order, file, jobNumber: 'INT-review', step: 'website-motion' };
};
const order = (kind, more = []) => ({ job: 'INT-review',
  motion: { motion: kind }, records: [{ artifact: 'website-design',
    kind: 'make', design: 'c1', richMedia: { routes: [{ kind, why: 'w' }],
      references: ['https://example.com/'] } }, ...more] });

test('made 3D of invented shapes is refused as code-drawn', async () => {
  // turned: an order with no model used to stop here. Now the one road
  // files it (picture tool, image-to-3D); no shape is ever invented
  const r = await motionMaker({ motionRender: () => assert.fail('rendered'),
    blenderClean: () => assert.fail('cleaned'), premake: openGate(),
    modelCall: async () => { throw new Error('the picture tool is asked'); },
    ask: async () => ({ text: 'a bread basket' }) })(ctx(order('made-3d')));
  assert.match(r.message, /the picture tool is asked/);
});

test('a film starts only from a signed-off picture', async () => {
  const png = write(temp(), 'plate.png', 'png');
  const o = order('film', [{ artifact: 'website-visuals', kind: 'make',
    files: [png] }]);
  const r = await motionMaker({ ask: () => assert.fail('asked'),
    filmRoad: () => assert.fail('made') })(ctx(o));
  assert.match(r.message, /not signed off/);
});

test('the scene writer drafts, is reviewed and mends in the loop', async () => {
  const glb = write(temp(), 'm.glb', 'glb');
  // turned: a model is used only with its record beside it
  write(path.dirname(glb), 'm.record.json', JSON.stringify({ source: 's',
    model: 'm', prompt: 'p', licence: { route: 'fal' },
    madeBy: 'gateway-picture+image-to-3d+blender-clean',
    sha256: createHash('sha256').update('glb').digest('hex') }));
  const made = { artifact: 'model-3d', kind: 'make', files: [glb],
    madeBy: 'gateway-picture+image-to-3d+blender-clean' };
  const scene = (z) => JSON.stringify({ objects: [{ id: 'a', model: 'm1',
    transform: { position: [0, 0, z] } }], camera: {} });
  const log = [];
  const say = fakeModel({ draft: () => scene(0), adjust: () =>
    JSON.stringify({ outcomes: [{ index: 0, status: 'applied' }],
      text: scene(1) }), review: (c) => JSON.stringify({ adjustments: [{
    what: 'raise it', where: 'a', rule: 'bar' }], checked: [] }) },
  log);
  let used;
  const r = await motionMaker({ loop: config(false), ask: say,
    motionRender: (spec) => { used = spec; throw new Error('stop here'); } })(
    ctx(order('made-3d', [made])));
  assert.match(r.message, /stop here/);
  assert.deepEqual(log.map((c) => c.step), ['draft', 'review', 'adjust']);
  assert.match(log[0].carried, /## segment /);
  assert.deepEqual(used.objects[0].transform.position, [0, 0, 1]);
});

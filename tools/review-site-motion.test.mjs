// Review of the website motion step (LEDGER 5bb): what code holds about
// the made film, the judge's view of it, its first frame and made 3D.
// No paid call.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seenFiles } from './lib/motion-frames.mjs';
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

test('the judge is shown a film second by second, with its times', () => {
  const file = path.join(temp(), 'f.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
    'testsrc=size=320x180:rate=24:duration=8', '-pix_fmt', 'yuv420p', file]);
  const seen = seenFiles([file]);
  assert.equal(seen.length, 8);
  assert.match(seen[0].name, /^f-01-at-0\.0s\.jpg$/);
  assert.match(seen[7].name, /-08-at-7\.\ds\.jpg$/);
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

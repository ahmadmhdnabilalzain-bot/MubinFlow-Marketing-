// What the judge of motion, interaction, speed and the phone is given
// (LEDGER 4nt, 4nu, 4ny): the evidence's notes as facts, held files
// fetched by hash, ours measured, and a gap where nothing is held.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { register } from 'tsx/esm/api';
import {
  heldFile, interactionFacts, phonePictures,
} from './lib/live-evidence.mjs';
import {
  oursInteraction, oursPhone, oursSpeed, motionOf,
} from './lib/live-ours.mjs';
import { gatherLive } from './lib/live-gather.mjs';

register();
const m = await import('../packages/marketing/src/marketing/index.ts');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'live-test-'));
const hex = (b) => crypto.createHash('sha256').update(b).digest('hex');

test('notes become hover, menu and transition facts', () => {
  const e = { aspects: {
    interaction: { notes: ['Hover on "Go": changes bg, color.',
      '185 links and buttons carry a transition.'] },
    menus: { notes: ['Desktop dropdown opened: no dropdown found; phone '
      + 'menu button opened.'] } } };
  assert.deepEqual(interactionFacts(e), { hover: true, focus: null,
    menu: true, transitions: 185 });
  const none = { aspects: { interaction: { notes: ['Hover on "Go": no '
    + 'style change at once.'] }, phone: { notes: ['Phone menu: no menu '
    + 'button found.'] } } };
  assert.equal(interactionFacts(none).hover, false);
  assert.equal(interactionFacts(none).menu, false);
  assert.equal(interactionFacts({}).hover, null);
});

test('the phone pictures shown are first screens, at most two', () => {
  const e = { aspects: { phone: { pictures: ['a/home-pf.webp',
    'a/home-p1.webp', 'a/pb-mpo.webp'] } } };
  assert.deepEqual(phonePictures(e), ['a/home-p1.webp', 'a/home-pf.webp']);
});

test('a held file is copied only when its hash matches the list', () => {
  const root = tmp(); const ref = tmp();
  fs.mkdirSync(path.join(root, 'lab/x'), { recursive: true });
  fs.mkdirSync(path.join(ref, 'lab/x'), { recursive: true });
  fs.writeFileSync(path.join(ref, 'lab/x/a.mp4'), 'film');
  fs.writeFileSync(path.join(ref, 'lab/x/b.mp4'), 'tampered');
  fs.writeFileSync(path.join(root, 'lab/x/l.sha256'),
    `${hex('film')}  lab/x/a.mp4\n${hex('real')}  lab/x/b.mp4\n`);
  assert.ok(heldFile('lab/x/a.mp4', root, ref));
  assert.equal(heldFile('lab/x/b.mp4', root, ref), null, 'hash differs');
  assert.equal(heldFile('lab/x/c.mp4', root, ref), null, 'not listed');
});

test('ours is read from the probe and the capture, never guessed', () => {
  const d = tmp();
  assert.equal(oursInteraction(d), null);
  fs.writeFileSync(path.join(d, 'facts.json'), JSON.stringify({
    hover: { before: { bg: 'a' }, after: { bg: 'b' } },
    focus: { visible: true }, phoneMenu: true,
    desktop: { transitions: 3, nav: ['a', 'b', 'c'] },
    phoneWidths: [{ width: 390 }, { width: 360 }] }));
  fs.writeFileSync(path.join(d, 'phone-390-first.png'), 'p');
  assert.deepEqual(oursInteraction(d), { hover: true, focus: true,
    menu: true, transitions: 3 });
  assert.equal(oursPhone(d).files.length, 1);
  fs.writeFileSync(path.join(d, 'manifest.json'), JSON.stringify({
    measures: { lcpMs: 900, loadMs: 700, transferKb: 300, cls: 0.01 } }));
  assert.deepEqual(oursSpeed(d), { loadMs: 700, lcpMs: 900, kb: 300,
    cls: 0.01 });
  fs.writeFileSync(path.join(d, 'facts.json'), JSON.stringify({
    desktop: { transitions: 3, nav: ['a', 'b'] } }));
  assert.equal(oursInteraction(d).hover, null, 'no hover fact: unknown');
  assert.equal(oursInteraction(d).menu, false);
});

const film = (dir, name, src) => {
  const f = path.join(dir, name);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', src,
    '-t', '4', '-pix_fmt', 'yuv420p', f]);
  return f;
};

test('a recording that moves has motion; a frozen one has none', async () => {
  const d = tmp();
  const live = await motionOf(film(d, 'm.mp4',
    'mandelbrot=size=320x180:rate=25'));
  assert.ok(live.facts.moveShare > 0.3 && live.facts.firstMoveS !== null);
  assert.equal(live.files.length, 1);
  assert.equal(live.files[0].name, 'm.mp4'); // the film, not a sheet
  const dead = await motionOf(film(d, 'f.mp4',
    'color=c=blue:size=320x180:rate=25'));
  assert.equal(dead.facts.moveShare, 0);
  assert.equal(dead.facts.firstMoveS, null);
  assert.equal(m.marketingMotionCap(dead.facts), 2);
});

test('gather leaves a reference with no held recording null', async () => {
  const root = tmp(); const ref = tmp(); const d = tmp();
  fs.mkdirSync(path.join(root, 'org'));
  const e = (id, video) => ({ id, aspects: { motion: { video },
    speed: { notes: ['Home loaded in 800 ms, largest paint at 900 ms, '
      + '100 KB moved.'] } } });
  const ev = path.join(root, 'org/visual-evidence.json');
  fs.writeFileSync(ev, JSON.stringify({ entries: [
    e('a', 'lab/x/a.mp4'), e('b', 'lab/x/b.mp4')] }));
  fs.mkdirSync(path.join(ref, 'lab/x'), { recursive: true });
  fs.mkdirSync(path.join(root, 'lab/x'), { recursive: true });
  const held = film(path.join(ref, 'lab/x'), 'a.mp4',
    'mandelbrot=size=320x180:rate=25');
  fs.writeFileSync(path.join(root, 'lab/x/l.sha256'), `${hex(
    fs.readFileSync(held))}  lab/x/a.mp4\n`);
  const got = await gatherLive({ ids: ['a', 'b'], m, root, refDir: ref,
    ours: { film: path.join(d, 'none.mp4') }, aspects: ['motion', 'speed'],
    env: { MF_VISUAL_EVIDENCE: ev } });
  assert.ok(got.motion.refs.a.facts.moveShare > 0);
  assert.equal(got.motion.refs.b, null);
  assert.equal(got.speed.refs.a.kb, 100);
  assert.equal(got.speed.ours, null);
});

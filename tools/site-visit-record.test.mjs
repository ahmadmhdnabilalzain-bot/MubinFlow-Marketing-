// The rest of the visitor's commands: keys, typing, sizes, recording and
// the refusal to record a machine that does not really draw.
import assert from 'node:assert/strict';
import test from 'node:test';
import { COMMANDS, runner } from './lib/visit/agent/commands.mjs';
import { drawRefusal } from './lib/visit/agent/guards.mjs';
import { proof, recordArgs, shownRate } from
  './lib/visit/agent/recorder.mjs';
import { LIGHT } from './lib/visit/agent/light.mjs';
import { ran, run, standIn } from './lib/visit/standin.mjs';

const sent = (m, method) => m.log.filter((l) => l[0] === method);

test('key: the listed keys only, never one that sends a form', async () => {
  const m = standIn();
  assert.deepEqual(await run(m, 'key', { name: 'Escape' }),
    { key: 'Escape' });
  await assert.rejects(run(m, 'key', { name: 'F5' }), /keys:/);
  const f = standIn({ inField: true });
  await assert.rejects(run(f, 'key', { name: 'Return' }), /send a form/);
  assert.equal(ran(f, 'xdotool').length, 0);
});

test('type: never into a form', async () => {
  const m = standIn();
  assert.deepEqual(await run(m, 'type', { text: 'wasd' }), { typed: 4 });
  const f = standIn({ inField: true });
  await assert.rejects(run(f, 'type', { text: 'a' }), /into a form/);
  assert.equal(ran(f, 'xdotool').length, 0);
});

test('back: goes back and says where', async () => {
  const r = await run(standIn(), 'back');
  assert.equal(r.url, 'https://example.com/');
});

test('phone and desktop: the screen is told it is held upright',
  async () => {
    const m = standIn();
    const r = await run(m, 'phone');
    assert.equal(r.pictureWidth, 390);
    assert.equal(r.picture, undefined);
    const e = sent(m, 'Emulation.setDeviceMetricsOverride')[0][1];
    assert.equal(e.screenOrientation.type, 'portraitPrimary');
    assert.equal(e.screenHeight, 844);
    assert.equal((await run(m, 'desktop', { size: 1080 })).records.w, 1920);
    assert.equal((await run(m, 'desktop')).records.w, 2560);
    await run(m, 'record', { on: 'on' });
    await assert.rejects(run(m, 'phone'), /stop the recording/);
  });

test('tablet: an upright touch screen that fits and records', async () => {
  const m = standIn();
  const r = await run(m, 'tablet');
  assert.deepEqual(r.records, { w: 1024, h: 1366 });
  assert.equal(sent(m, 'Emulation.setTouchEmulationEnabled')[0][1]
    .enabled, true);
  await assert.rejects(run(m, 'move', { x: 1, y: 1 }), /no pointer/);
});

test('record: 60 frames a second with sound, then stopped', async () => {
  const m = standIn();
  const on = await run(m, 'record', { on: 'on' });
  assert.match(on.recording, /desktop\.mp4$/);
  const args = recordArgs('desktop', 'f.mp4').join(' ');
  assert.match(args, /-framerate 60 .*-f pulse .*visit\.monitor/);
  assert.match(args, /2560x1440/);
  await assert.rejects(run(m, 'record', { on: 'on' }), /already/);
  m.advance(5000);
  const off = await run(m, 'record', { on: 'off' });
  assert.deepEqual([off.seconds > 0, off.bytes], [true, 1234]);
  await assert.rejects(run(m, 'record', { on: 'off' }), /nothing/);
  await assert.rejects(run(m, 'record', { on: 'maybe' }));
});

test('record: refused when software draws or the page is slow', async () => {
  for (const [over, why] of [
    [{ renderer: 'ANGLE (Mesa, llvmpipe (LLVM 15))' }, /software/],
    [{ renderer: 'ANGLE (Google, SwiftShader)' }, /software/],
    [{ renderer: '' }, /software/],
    [{ fps: 25 }, /25 frames/],
    [{ shown: 6 }, /screen shows/]]) {
    const m = standIn(over);
    await assert.rejects(run(m, 'record', { on: 'on' }), why);
    assert.equal(ran(m, 'spawn').length, 0);
  }
  assert.equal(drawRefusal({ renderer: 'NVIDIA', fps: 40, shown: 40 }), '');
});

test('the screen itself is read back to count new frames', async () => {
  assert.equal(await shownRate(standIn({ shown: 60 })), 60);
  assert.equal(await shownRate(standIn({ shown: 7 })), 7);
  assert.match(LIGHT, /webgl2/);
  const m = standIn();
  const p = await proof(m, m.lightPage);
  assert.equal(p.refusal, '');
  assert.equal(p.fps, 60);
  assert.equal(ran(m, 'go').at(-1)[1], 'https://example.com/');
});

test('fps, gpu, proof and status report the machine', async () => {
  const m = standIn();
  assert.equal((await run(m, 'fps')).fps, 60);
  assert.equal((await run(m, 'gpu')).card, 'NVIDIA GeForce RTX 4090');
  assert.equal((await run(m, 'proof')).refusal, '');
  assert.equal((await run(m, 'status')).recording, null);
});

test('the runner: unknown commands refused, one at a time', async () => {
  const order = [];
  const table = { slow: async () => {
    await new Promise((r) => setTimeout(r, 20));
    order.push('slow');
  }, quick: () => order.push('quick') };
  const go = runner({}, table);
  await Promise.all([go('slow'), go('quick')]);
  assert.deepEqual(order, ['slow', 'quick']);
  await assert.rejects(go('toString'), /no command/);
  assert.deepEqual(Object.keys(COMMANDS).sort(), ['back', 'click',
    'desktop', 'drag', 'figures', 'fps', 'gpu', 'hover', 'key', 'look', 'move',
    'open', 'phone', 'press', 'proof', 'record', 'status', 'store', 'tablet',
    'taken', 'type',
    'wheel']);
});

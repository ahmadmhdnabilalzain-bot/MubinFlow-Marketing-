// A paid ask that fails is sent twice at most in an order, then held with
// the reason: no retry of the order multiplies a paid call. The fal and
// ElevenLabs sends are tried in packages/media-gen/tests/paid-asks.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { paidOnce, PAID } from './lib/social-genfilm-paid.mjs';
import { paidCalls } from './lib/social-genfilm-calls.mjs';
import { UsageRefusal } from './lib/usage.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'asks-'));
const ARGS = { shot: { shot: 's1', model: 'happy_wan', seconds: 4,
  prompt: 'x' }, speech: { text: 'Come by.', voice: 'v' },
voiceCheck: { text: 'Come by.' }, restyle: { prompt: 'x' },
music: { seconds: 6 } };

for (const name of PAID) {
  test(`${name}: two failed asks, then held with the reason`, async () => {
    const dir = tmp();
    let sent = 0;
    const d = { [name]: async () => { sent++;
      throw new Error('the provider said no'); } };
    const ask = (a) => paidOnce(d, dir, 'p1')[name](a);
    // other words for the same shot are the same ask
    for (const prompt of ['x', 'y']) await assert.rejects(ask({
      ...ARGS[name], prompt }), /the provider said no/);
    await assert.rejects(ask({ ...ARGS[name], prompt: 'z' }), (e) =>
      e.unprepared === true && /failed twice.*the provider said no/
        .test(e.message));
    assert.equal(sent, 2);
    assert.equal(paidCalls(dir, 'p1').length, 2);
  });
}

test('4k: one that then answers starts its count again, for two takes',
  async () => {
  const dir = tmp();
  let sent = 0;
  const d = { shot: async () => { if (++sent % 2) throw new Error('no');
    return { bytes: Buffer.from('f') }; } };
  const ask = (prompt) => paidOnce(d, dir, 'p1').shot({ ...ARGS.shot,
    prompt });
  for (const p of ['a', 'b']) {
    await assert.rejects(ask(p), /^Error: no$/);
    await ask(p);
  }
  assert.equal(sent, 4);
});

test('a lost answer still being looked up is not a failed ask', async () => {
  const dir = tmp();
  let sent = 0;
  const d = { shot: async () => { sent++;
    throw new Error('this paid call is still open'); } };
  for (let i = 0; i < 4; i++) await assert.rejects(
    paidOnce(d, dir, 'p1').shot(ARGS.shot), /still open/);
  assert.equal(sent, 4);
});

test('a send the spend gate refused is not counted', async () => {
  const dir = tmp();
  let refuse = true;
  const d = { shot: async () => {
    if (refuse) throw new UsageRefusal('the order\'s cap is reached');
    return { bytes: Buffer.from('f') }; } };
  const ask = () => paidOnce(d, dir, 'p1').shot(ARGS.shot);
  for (let i = 0; i < 2; i++) await assert.rejects(ask(), UsageRefusal);
  refuse = false;
  assert.ok((await ask()).bytes);
});

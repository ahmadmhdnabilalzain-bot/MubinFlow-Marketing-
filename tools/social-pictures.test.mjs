// Visual making is paused (LEDGER 4tr): the picture step asks the
// pre-make gate and is refused while org/pre-make.json says paused,
// whatever the environment holds; the order goes on with a labelled
// stand-in. Each rule has a planted fault.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makePicture, standInPng } from './lib/social-pictures.mjs';
import { config } from './lib/pre-make.mjs';

const on = () => ({ ...config(), visualMaking: { paused: true } });
const ask = { prompt: 'fresh bread, natural light', job: 'INT-x',
  dir: '/nonexistent' };

test('planted: paused, a picture is refused with rule 4tr', async () => {
  const r = await makePicture({ ...ask, premake: on() });
  assert.equal(r.ok, false);
  assert.equal(r.rule, '4tr');
  assert.match(r.why, /refused \(4tr\)/);
});
test('planted: no env var lifts the pause', async () => {
  const was = process.env.MARKETING_PICTURES;
  process.env.MARKETING_PICTURES = '1';
  const r = await makePicture({ ...ask, premake: on() });
  if (was === undefined) delete process.env.MARKETING_PICTURES;
  else process.env.MARKETING_PICTURES = was;
  assert.equal(r.rule, '4tr');
});
test('the real file is open (4vp); the pause stays proven by a planted '
  + 'file', () => {
  assert.equal(config().visualMaking.paused, false);
  assert.equal(on().visualMaking.paused, true);
});
test('the stand-in is a real PNG', () => {
  const b = standInPng();
  assert.deepEqual([...b.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47]);
});

test('the real gate lets a picture be drafted: the checklist is asked of '
  + 'the written prompt, not of the art direction', async () => {
  let drafted = 0;
  // the gate's talk about the prompt is kept in the job's own folder
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-check-'));
  const r = await makePicture({ prompt: 'a calm desk in morning light',
    job: 'INT-gate-check', dir,
    ask: async (c) => { drafted += 1; return { text: 'x', model: c.model }; },
    render: async () => { throw new Error('stop at the render'); } });
  assert.equal(drafted, 1, r.why);
  fs.rmSync(dir, { recursive: true, force: true });
});

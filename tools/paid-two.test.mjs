// Two runs of one job started at once, each wording its own prompt, with
// random waits at every write: each paid thing is bought as often as one
// run buys it, never more. Nothing here reaches the network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROADS, seed } from './lib/paid-kill-roads.mjs';
import { submits } from './lib/paid-kill-fal.mjs';
import { websiteOrder } from './lib/paid-two-order.mjs';

const RUN = new URL('./lib/paid-kill-run.mjs', import.meta.url).pathname;
const WEB = new URL('./lib/paid-two-website.mjs', import.meta.url).pathname;
// a few rounds in the check, so the file ends in time; PAID_PAIRS=20 proves
const ROUNDS = Number(process.env.PAID_PAIRS ?? 3);
// the 3D model is a picture and its mesh; the logo draws two candidates,
// the cast two members
const ONE_RUN = (road) => (['model3d', 'logo', 'people'].includes(road)
  ? 2 : 1);

const node = (args, env = {}) => new Promise((done) => {
  const p = spawn(process.execPath, ['--import', 'tsx', ...args],
    { env: { ...process.env, ...env } });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  p.on('close', () => {
    const line = out.split('\n').find((l) => l.startsWith('@@'));
    done(line ? JSON.parse(line.slice(2))
      : { ok: false, why: out.slice(-300) });
  });
});

const run = (road, root) => node([RUN, road, root, '0'], { PAUSE: '30' });
// the second run starts late by chance: it may find the first one's files
const late = (start) => new Promise((go) => {
  setTimeout(() => go(start()), Math.random() * 2500);
});
const website = (o) => node([WEB, o.file, o.wordmark, o.log],
  { MARKETING_PAID_JOBS: path.join(o.dir, 'paid-jobs') });

for (const road of Object.keys(ROADS)) {
  test(`${road}: two runs at once buy what one buys`, async () => {
    const bad = [];
    for (let i = 0; i < ROUNDS; i += 1) {
      const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-two-'));
      seed(path.join(root, 'work'));
      const both = await Promise.all([run(road, root),
        late(() => run(road, root))]);
      const sent = submits(path.join(root, 'fal.log'));
      if (sent !== ONE_RUN(road) || !both.some((x) => x.ok)) {
        bad.push(`${i}: sent ${sent} `
          + JSON.stringify(both.map((x) => x.why?.slice(0, 160))));
      }
      fs.rmSync(root, { recursive: true, force: true });
      if (bad.length >= 3) break;
    }
    assert.deepEqual(bad, [], `${ROUNDS} rounds`);
  });
}

test('website pictures: two runs at once buy what one buys', async () => {
  const bad = [];
  for (let i = 0; i < ROUNDS; i += 1) {
    const o = websiteOrder();
    const both = await Promise.all([website(o),
      late(() => website(o))]);
    const sent = submits(o.log);
    if (sent !== 1 || !both.every((x) => x.ok)) {
      bad.push(`${i}: sent ${sent} ${JSON.stringify(both.map((x) => x.why))}`);
    }
    fs.rmSync(o.dir, { recursive: true, force: true });
  }
  assert.deepEqual(bad, [], `${ROUNDS} rounds`);
});

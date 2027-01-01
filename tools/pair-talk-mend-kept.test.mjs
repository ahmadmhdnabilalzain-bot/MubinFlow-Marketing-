// A pair talk with its tries used reads nothing new until it is released:
// its row names the release and then the hand-in, in that order.
import 'tsx';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { pairTalk } from './lib/pair-talk.mjs';

const say = async (_agent, c) => {
  if (c.task.startsWith('The manager ruled')) {
    return '{"takes":true,"words":"I will set it heavier."}';
  }
  if (c.task.includes('"settled"')) {
    return '{"settled":true,"words":"Reads well."}';
  }
  if (c.task.startsWith('Rule on')) {
    return '{"stands":false,"words":"Heavier face."}';
  }
  return c.task.includes('confirm')
    ? '{"confirmed":true,"words":"ok"}' : 'noted';
};
const version = (name, outcome = 'lose') => ({ round: 1, version: name,
  outcome, reasons: { verdict: [`weak type ${name}`] } });

test('after two noes, the row alone gets a new version read', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pair-mend-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  process.env.MF_JOBS_ROOT = dir;
  process.env.MF_SPEND_ROOT = path.join(dir, 'spend');
  const file = path.join(dir, 'row.json');
  fs.writeFileSync(file, '{}');
  let talk;
  const run = async (v) => {
    talk = await pairTalk(file, v, { maker: 'logo-designer', say,
      job: 'J1' });
    process.exitCode = 0;
  };
  for (let n = 0; n < 8 && talk?.stands !== false; n += 1) {
    await run(version('one'));
  }
  await run(version('two'));
  await run(version('three'));
  await run(version('four', 'win'));
  assert.ok(!talk.acted, 'spent: nothing more is read by itself');
  const [{ why }] = JSON.parse(fs.readFileSync(path.join(dir, 'internal',
    'J1', 'held.json'), 'utf8'));
  const release = /Release it with: (cd .*?) #/.exec(why)?.[1];
  assert.ok(release, why);
  assert.ok(why.indexOf(release) < why.indexOf('hand it in with'), why);
  execSync(release, { stdio: 'pipe' });
  await run(version('four', 'win'));
  assert.ok(talk.acted, JSON.stringify(talk.turns.slice(-4)));
});

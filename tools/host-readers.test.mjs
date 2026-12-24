// Every host reader goes through the real knowledge door and usage
// gateway, with only the model stood in: a reader the door refuses can
// never run live.
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';
import { test } from 'node:test';
import { adLawOver } from '../packages/host-prod/src/ads-law-door.ts';
import { panelReadOver } from '../packages/host-prod/src/ads-maker.ts';
import { askOf, readerOf } from '../packages/host-prod/src/model-ask.ts';
import { readBackJob }
  from '../packages/host-prod/src/read-back-wiring.ts';
import { useSpawn } from './lib/claude-spawn.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';

const fake = (answer) => (cmd, args) => {
  const p = new EventEmitter();
  Object.assign(p, { stdin: new PassThrough(), stdout: new PassThrough(),
    stderr: new PassThrough(), kill: () => {} });
  p.stdin.on('end', () => {
    const model = args[args.indexOf('--model') + 1];
    p.stdout.write(`${JSON.stringify({ type: 'result', is_error: false,
      result: answer, session_id: 's1', total_cost_usd: 0.001,
      modelUsage: { [model]: {} }, usage: { input_tokens: 10,
        output_tokens: 5 } })}\n`);
    p.emit('close', 0);
  });
  p.stdin.resume();
  return p;
};
const env = () => ({ MF_JOBS_ROOT: tempDir('readers-'),
  MARKETING_SEARCH_CAP_USD: '50', CAP: '50' });
const JOB = { job: 'INT-readers', capEnv: 'CAP' };

async function live(answer, fn) {
  useSpawn(fake(answer));
  try { return await fn(); } finally { useSpawn(null); }
}
const ask = { system: 'Read this.', task: 'Fresh bread from seven.' };

test('the ads preflight and edit reader reads', async () => {
  const read = await readerOf(env(), { ...JOB, service: 'paid-social' });
  const got = await live('{"verdict":"clear","why":"plain"}', () =>
    panelReadOver(read)({ role: '', question: 'Is it plain?',
      material: 'Fresh bread' }));
  assert.equal(got.verdict, 'clear');
});

test('the ad-law reader reads, for ads and for social', async () => {
  for (const service of ['paid-social', 'social-content']) {
    const law = await adLawOver(env(), service);
    const ads = ['Fresh bread', 'Open daily'].map((w) =>
      ({ client: 'c', platform: 'meta', words: [w] }));
    // one call reads both; the reads after it make none
    await live('{"ads":[{"verdict":"fine"},{"verdict":"fine"}]}',
      () => law.prime(ads));
    for (const q of ads) {
      assert.deepEqual(await law.read(q), { verdict: 'fine' });
    }
  }
});

test('the team seats read', async () => {
  const read = await readerOf(env(), { ...JOB, service: 'social-content' });
  for (const role of ['operations-manager', 'account-manager',
    'managing-director']) {
    assert.equal(await live('OK', () => read({ role, ...ask })), 'OK');
  }
});

test('the read-back reader reads', async () => {
  const read = await readerOf(env(), { ...readBackJob('c'),
    capEnv: 'CAP' });
  assert.equal(await live('OK', () =>
    read({ role: 'account-manager', ...ask })), 'OK');
});

// a seat's text runs the generation loop: with the review held (4ts) it
// stops after the draft, so what counts is that the door let it through
for (const [role, service, preBrief] of [['copywriter', 'paid-social'],
  ['managing-director', 'social-content'],
  ['marketing-analyst', 'seo-geo'], ['copywriter', 'seo-geo'],
  ['client-onboarding', 'website', true]]) {
  test(`the ${role} seat for ${service} passes the door`, async () => {
    const seat = await askOf(env(), { ...JOB, service, preBrief });
    const said = await live('A plain line.', () => seat({ role, ...ask })
      .then(() => 'ok', (e) => e.message));
    assert.match(said, /^ok$|review held/);
  });
}

test('the meaning reader passes the door on both services', async () => {
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { readPiece } = await import('./lib/meaning-reader.mjs');
  const { withUsage } = await import('./lib/usage.mjs');
  const e = env();
  for (const [service, role] of [['website', 'copywriter'],
    ['social-content', 'media-maker']]) {
    const got = await live('{"faults":[]}', () => withUsage({ ...JOB,
      step: 'meaning', role, service, root: e.MF_JOBS_ROOT, env: e },
    () => readPiece({ kind: 'people', piece: { scenes: ['a baker'] },
      ask: claudeAsk, model: 'claude-sonnet-5-6' })));
    assert.deepEqual(got, []);
  }
});

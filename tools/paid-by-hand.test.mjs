// The two experiments that send by themselves are run by hand only and
// refuse to start without --pay; the study's watch of a film is kept like
// any other paid answer. No paid call.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { command } from './lib/paid-answers.mjs';
import { falAsk } from './social-study-read.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';

const dir = tempDir('paid-hand-');
process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
process.env.MF_SPEND_ROOT = path.join(dir, 'spend');
const sent = path.join(dir, 'sent');
fs.mkdirSync(path.join(dir, 'bin'));
fs.writeFileSync(path.join(dir, 'bin', 'claude'),
  `#!/bin/sh\necho x >> '${sent}'\nexit 1\n`, { mode: 0o755 });

const run = (...args) => spawnSync(process.execPath, ['--import', 'tsx',
  ...args], { cwd: path.resolve(import.meta.dirname, '..'),
  encoding: 'utf8', timeout: 120_000, env: { ...process.env,
    PATH: `${path.join(dir, 'bin')}${path.delimiter}${process.env.PATH}`,
    ANTHROPIC_BASE_URL: 'http://127.0.0.1:9', NO_PROXY: '127.0.0.1' } });

for (const args of [['tools/door-ab.mjs', 'run', '--out', dir],
  ['tools/social-briefing-run.mjs', '--only', 's01'], ['tools/app-art.mjs'],
  ['tools/card-art.mjs'], ['tools/effects-imagery.mjs'],
  ['tools/template-art.mjs']]) {
  test(`${args[0]} does not start without --pay`, () => {
    const got = run(...args);
    assert.notEqual(got.status, 0);
    assert.match(got.stderr, /run by hand.*--pay/);
    assert.equal(fs.existsSync(sent), false);
  });
}

test('the same watch of the same film is bought once', async () => {
  let bought = 0;
  const send = async () => {
    bought += 1;
    return { answer: { n: bought }, model: 'm', tokensIn: 1 };
  };
  const usage = { job: 'INT-x', step: 'social-study', role: 'film-editor',
    service: 'social-content' };
  const watch = () => command(() => falAsk(Buffer.from('v'), 'video/mp4',
    'watch', usage, (a) => a.answer !== undefined, send));
  const first = await watch();
  assert.deepEqual((await watch()).answer, first.answer);
  assert.equal(bought, 1);
});

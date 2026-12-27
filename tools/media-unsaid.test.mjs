// A review that sends the work back and names nothing is no verdict: asked
// once more, then one row on the clock. Nothing is held for good: a later
// run asks again, and a review that names a finding is taken. USD 0.
import 'tsx';
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { main } from './media-review.mjs';
import { saysNothing } from './lib/media-unsaid.mjs';

test('a return that names nothing is asked again, one row', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unsaid-'));
  process.env.MF_JOBS_ROOT = dir;
  process.env.MF_SPEND_ROOT = path.join(dir, 'spend');
  const at = (n, body) => {
    const f = path.join(dir, n);
    if (body !== undefined) fs.writeFileSync(f, body);
    return f;
  };
  let answer = 'Verdict: returned';
  let reviews = 0;
  const ask = async (q) => {
    if (q.files) reviews += 1;
    return { text: answer, costUsd: 0, model: 'claude-opus-5-6',
      units: { tokensIn: 1, tokensOut: 1 } };
  };
  const argv = ['--role', 'creative-director', '--maker', 'film-editor',
    '--task', at('task.md', 'Judge the pictures.'), '--out',
    at('review.md'), '--job', 'J1', '--step', 'pictures', '--piece', 'p1',
    '--order', at('order.json', '{"jobNumber":"J1"}'), '--media',
    at('a.png', 'take one')];
  const run = async () => {
    await main(argv, { ask });
    const code = process.exitCode;
    process.exitCode = 0;
    return code;
  };
  const rows = () => (JSON.parse(fs.readFileSync(at('order.json'), 'utf8'))
    .approvals ?? []).filter((r) => r.kind === 'held');
  for (const n of [1, 2]) {
    assert.equal(await run(), 1, `run ${n}`);
    assert.equal(reviews, 2 * n, `run ${n}: asked`);
    assert.equal(rows().length, 1, `run ${n}: rows`);
    assert.equal(rows()[0].clock, true);
    assert.ok(!fs.existsSync(at('review.md')), 'filed as a verdict');
  }
  answer = 'The cut drags in the middle.\nVerdict: returned';
  await run();
  assert.equal(reviews, 5);
  assert.ok(fs.existsSync(at('review.md')));
  assert.ok(!rows().some((r) => r.matter.includes('unsaid')), 'row stays');
});

test('a score, a heading or "N/A" names nothing', () => {
  for (const bare of ['SCORE: 40/100\nVerdict: returned',
    '## Verdict\nreturned', '## Verdict/returned', 'N/A\nVerdict: returned',
    'None.\n**Verdict:** returned', '- \n{}\nVerdict: returned']) {
    assert.equal(saysNothing(bare), true, JSON.stringify(bare));
  }
  assert.equal(saysNothing('The logo is cut.\nVerdict: returned'), false);
});

test('with no order nothing is asked: the run is refused', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unsaid-own-'));
  process.env.MF_JOBS_ROOT = dir;
  process.env.MF_SPEND_ROOT = path.join(dir, 'spend');
  fs.writeFileSync(path.join(dir, 'task.md'), 'Judge it.');
  fs.writeFileSync(path.join(dir, 'a.png'), 'take one');
  let asked = 0;
  const ask = async () => { asked += 1; return {}; };
  const { error } = console;
  const said = [];
  console.error = (x) => said.push(x);
  try {
    await main(['--role', 'creative-director', '--maker', 'film-editor',
      '--task', path.join(dir, 'task.md'), '--out', path.join(dir, 'r.md'),
      '--job', 'J1', '--step', 'pictures', '--piece', 'p1', '--media',
      path.join(dir, 'a.png')], { ask });
  } finally { console.error = error; }
  assert.equal(process.exitCode, 1);
  process.exitCode = 0;
  assert.equal(asked, 0);
  assert.match(said.join(' '), /--order/);
});

// A draft made on a ruling is read, never made again, where its
// reviewer is silent or the run stops (loop-review).
import test from 'node:test';
import assert from 'node:assert/strict';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, fakeRender, job }
  from './lib/gen-loop-testkit.mjs';
import { liftingText, ruled } from './lib/had-testkit.mjs';

const never = () => JSON.stringify({ settled: false, words: 'Still.' });

async function run(mode, disk, seen) {
  const fake = fakeModel({ confirm: (c) => {
    if (seen.made === 0) return never();
    seen.checks.push(c.task);
    seen.atCheck ??= structuredClone(disk.part);
    return mode.check?.() ?? JSON.stringify({ settled: true,
      words: 'Taken.' });
  }, rule: () => ruled('Say the opening hour.', false),
  adjust: (c) => {
    if (!c.task.includes('Say the opening hour')) {
      return JSON.stringify({ outcomes: [{ index: 0, status: 'applied' }],
        text: 'draft v2' });
    }
    seen.made += 1;
    return JSON.stringify({ outcomes: [{ index: 0, status: 'applied' }],
      text: `ruled draft ${'abc'[seen.made - 1]}` });
  } });
  const model = (c) => liftingText(c) ?? fake(c);
  return generate(job(), { config: config(false), render: fakeRender(),
    part: { had: disk.part ?? null, done: () => {},
      save: (p) => { disk.part = structuredClone(p); } },
    model });
}

for (const [name, check] of [['silent', () => ''],
  ['broken', () => { throw new Error('the run failed'); }],
  ['killed', null]]) {
  test(`loop: ${name} reviewer after the ruled draft`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
    const disk = {};
    const seen = { made: 0, checks: [], atCheck: null };
    const mode = { check };
    await run(mode, disk, seen).catch((e) => e);
    assert.equal(seen.made, 1);
    // killed: only what was on file when the reviewer was asked is left
    if (name === 'killed') disk.part = seen.atCheck;
    mode.check = null;
    t.mock.timers.tick(60_000);
    let out = await run(mode, disk, seen).catch((e) => e);
    t.mock.timers.tick(7 * 3600_000);
    if (!out?.content) out = await run(mode, disk, seen);
    assert.equal(seen.made, 1, 'the ruled draft is not made again');
    assert.match(out.content, /ruled draft a/);
  });
}

test('loop: killed after a no', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
  const disk = {};
  const seen = { made: 0, checks: [], atCheck: null };
  let n = 0;
  const mode = { check: () => {
    n += 1;
    if (n === 1) return JSON.stringify({ settled: false, words: 'No.' });
    seen.atSecond = structuredClone(disk.part);
    throw new Error('the run failed');
  } };
  await run(mode, disk, seen).catch((e) => e);
  disk.part = seen.atSecond;
  mode.check = null;
  let out;
  for (const h of [1, 7, 30]) {
    t.mock.timers.tick(h * 3600_000);
    out = await run(mode, disk, seen).catch((e) => e);
    if (out?.content) break;
  }
  assert.equal(seen.made, 2, 'the ruled draft is not made again');
  assert.match(out.content, /ruled draft b/);
});

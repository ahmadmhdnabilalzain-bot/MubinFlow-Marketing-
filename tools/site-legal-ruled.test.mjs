// A ruled legal edit is met only by a new sentence that the writer who
// asked takes: the same one, or a refused one, holds; two tries in all.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { confirmEdits } from './lib/site-legal-talk.mjs';
import { ruled } from './lib/had-testkit.mjs';

const change = { page: 'privacy', language: 'ar', why: 'language',
  from: 'نحفظ بياناتك.', to: 'نحفظ بياناتكم.' };
const NEW = 'ونحفظ بياناتكم.';
const json = (v) => JSON.stringify(v);

/** `to(n)`: the editor's sentence after the ruling; `takes`: the check. */
function legal({ to, takes = true }) {
  const seen = [];
  let decided = false;
  const seat = async ({ step, role, task }) => {
    seen.push({ step, role, task });
    if (step === 'talk-legal-read') {
      return json({ verdicts: JSON.parse(task).map(({ id }) =>
        ({ id, settled: false, words: 'Not yet.' })) });
    }
    if (step === 'talk-rule') {
      decided = true;
      return ruled('Keep the verb first.', false);
    }
    if (step.startsWith('talk-have')) {
      return json({ confirmed: true, words: 'I have it.' });
    }
    if (step === 'talk-legal-check') {
      return json({ settled: takes, words: takes ? 'Taken.' : 'No.' });
    }
    return json({ to: decided ? to : change.to });
  };
  const ctx = { talks: [], save: () => {}, seat,
    cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'legal-')) };
  const run = () => confirmEdits(ctx, {}, [change], () => true);
  return { ctx, seen, run };
}
const of = (seen, step) => seen.filter((s) => s.step === step);

test('a new sentence the writer takes meets the ruling', async () => {
  const { ctx, seen, run } = legal({ to: NEW });
  const [out] = await run();
  assert.equal(out.to, NEW);
  assert.equal(of(seen, 'talk-legal-check')[0].role, 'copywriter');
  assert.ok(ctx.talks[0].acted);
});

for (const [name, how] of [['the same sentence', { to: change.to }],
  ['a sentence the writer refuses', { to: NEW, takes: false }]]) {
  test(`${name} holds the edit, on every later run`, async () => {
    const { ctx, seen, run } = legal(how);
    for (let n = 0; n < 2; n += 1) {
      await assert.rejects(run(), /ruled and not acted on/);
    }
    const paid = seen.length;
    await assert.rejects(run(), /ruled and not acted on/);
    assert.equal(seen.length, paid);
    assert.ok(!ctx.talks[0].acted);
  });
}

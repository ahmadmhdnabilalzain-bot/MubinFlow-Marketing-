import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seedOrder } from './live/web-assemble/seed.mjs';
import { settle, LATER } from './lib/talks.mjs';
import { against } from './lib/talk-ruling.mjs';
import { forStep } from './lib/action-steps.mjs';

const RULING = 'State that no single man is ever addressed.';
const AT = 'arabic-brand-sheet@1';

/** The talk as the used-source road leaves it once the manager rules. */
async function ruledTalk() {
  const talks = [];
  const yes = async () => ({ confirmed: true, words: 'I have the ruling.' });
  await settle(talks, { id: `hand-over/${AT}>copywriter`,
    channel: 'hand-over', opener: 'copywriter', answerer: 'arabic-editor',
    about: 'The rule names no single reader.', answer: 'It does.',
    handedOver: true, read: async () => ({ settled: false, words: 'No.' }),
    again: async () => 'It does.', ruler: undefined, spent: true,
    rule: async () => ({ stands: false, words: RULING }), have: yes,
    act: async () => LATER, client: 'stand-in-marsa' });
  return talks[0];
}

async function ruledOrder() {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-'));
  const file = seedOrder(out);
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  // the copy's writer already used the sheet: the ruling ends that talk
  const ruled = await ruledTalk();
  assert.ok(order.talks.some((t) => t.id === ruled.id));
  order.talks = order.talks.map((t) => (t.id === ruled.id ? ruled : t));
  fs.writeFileSync(file, JSON.stringify(order));
  return { file, jobs: path.join(out, 'jobs') };
}

function run({ file, jobs }, mode) {
  const kit = path.join(import.meta.dirname, 'lib/site-ruled-testkit.mjs');
  const r = spawnSync(process.execPath,
    ['--import', 'tsx', kit, file, jobs, mode], { encoding: 'utf8' });
  const said = r.stdout.split('\n@@')[1];
  assert.ok(said, `${r.stdout}${r.stderr.slice(-1500)}`);
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const talk = order.talks.find((t) => t.id.startsWith(`hand-over/${AT}>`));
  return { ...JSON.parse(said), order, talk };
}
const of = (got, start) => got.log.filter((s) => s.step.startsWith(start));

test('the writer has the ruling, files anew, the producer closes it',
  async () => {
    const o = await ruledOrder();
    const got = run(o, 'yes');
    assert.equal(got.exit, 0);
    assert.equal(of(got, 'ruled-')[0].role, 'arabic-editor');
    assert.match(of(got, 'ruled-')[0].task, new RegExp(RULING));
    assert.equal(of(got, 'used-check')[0].role, 'copywriter');
    assert.match(of(got, 'used-check')[0].task, /Never a single man/);
    assert.ok(got.talk.acted);
    assert.deepEqual(against(got.order.talks, 'arabic-brand-sheet@2'), []);
  });

for (const [mode, name] of [['same', 'a writer who changes nothing'],
  ['no', 'a producer who refuses']]) {
  test(`${name}: held, two tries over all runs`, async () => {
    const o = await ruledOrder();
    const first = run(o, mode);
    assert.equal(first.exit, 1);
    assert.ok(!first.talk.acted);
    assert.match(against(first.order.talks, AT)[0], new RegExp(RULING));
    assert.match(JSON.stringify(first.order.waits),
      /arabic-brand-sheet is held/);
    if (mode === 'no') {
      assert.match(against(first.order.talks, 'arabic-brand-sheet@2')[0],
        new RegExp(RULING));
    }
    const second = run(o, mode);
    assert.equal(second.exit, 1);
    const third = run(o, mode);
    assert.equal(third.exit, 1);
    assert.equal(of(third, 'ruled-').length + of(third, 'used-check').length,
      0);
    assert.equal(third.talk.turns.filter((t) => t.text
      === 'A try at the ruled work begins.').length, 2);
  });
}

test('the writer under a ruling is given the document\'s own guides', () => {
  const at = { step: 'ruled-arabic-brand-sheet-v1', role: 'arabic-editor',
    order: {} };
  assert.ok(forStep(at).actions.includes('doc-arabic-brand-sheet'));
});

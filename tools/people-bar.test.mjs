// The bar for people and the choice of model (LEDGER 4zj, 4zm): the
// judge is told the owner's bar at every look, a picture it says looks
// made is never handed back, and a model chosen over the default for a
// kind of picture names the judged sheets that chose it.
import './lib/gate-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { craftMap } from './lib/craft-handover.mjs';
import { BAR, judgePeople } from './lib/people-judge.mjs';
import { shootJudged } from './lib/people-shoot.mjs';

const BYTES = Buffer.from('a picture');

test('4zj: every judged look is held against the owner\'s bar', async () => {
  let task = '';
  const ask = async (c) => (c.step === 'locate' ? { text: '{"boxes":[]}' }
    : (task = c.task, { text: '{"believed":false,"youngest":40,'
      + '"tells":[{"where":"face","tell":"waxy skin"}]}' }));
  const v = await judgePeople({ bytes: BYTES, ask, cut: () => [],
    models: { find: 'a', judge: 'b' } }).catch((e) => e);
  // no crop could be cut of stand-in bytes: cut a tile by hand
  assert.match(v.message, /close look/);
  const got = await judgePeople({ bytes: BYTES, ask,
    cut: () => [{ name: 'face-1.jpg', bytes: BYTES }],
    models: { find: 'a', judge: 'b' } });
  assert.ok(task.includes(BAR), 'the judge was not told the bar');
  assert.match(BAR, /talking in their car/);
  assert.equal(got.believed, false);
});

test('4zj: what looks made at every turn reaches nobody', async () => {
  const take = async () => ({ bytes: BYTES, costUsd: 0 });
  const no = async () => ({ believed: false, change: 'real skin' });
  await assert.rejects(shootJudged({ first: take, change: take,
    fresh: take, faceless: take, judge: no }),
  /no take reads as photographed/);
});

test('4zm: a model other than the default was chosen by a judged test',
  () => {
    const { pictureModels, defaultModel } = craftMap();
    for (const [kind, row] of Object.entries(pictureModels)) {
      if (row.model === defaultModel.picture) continue;
      assert.ok(row.judged?.length, `${kind}: no judged sheet`);
      for (const f of row.judged) assert.ok(fs.existsSync(f), f);
    }
    // parts lifted out in layers stay on the model that makes layers
    assert.equal(pictureModels.layers.model, 'nano_banana_3');
  });

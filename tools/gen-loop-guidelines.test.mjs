// The cause of the refused people frames (LEDGER 4tn, 4tp, 4tz): a plan
// that makes a picture must list the guideline files the gate names. The
// loop gives the plan call their text and lists them, so a picture made
// under the real gate list is no longer refused for "no answer for the
// guideline files". Planted: a plan that lists none is still refused.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openGate, premake } from './lib/pre-make.mjs';
import { generate } from './lib/gen-loop.mjs';
import { guidelinesOf } from './lib/plan-guidelines.mjs';
import { config, fakeModel, fakeRender, job } from
  './lib/gen-loop-testkit.mjs';

const FILES = ['docs/standards/ui-bans.md', 'docs/standards/ui-bans-2.md',
  'docs/standards/ui-bans-3.md'];
const gate = { ...openGate(), requiredGuidelines: FILES };
const media = (o) => job({ kind: 'picture', madeBy: 'gateway',
  premakeConfig: gate, ...o });

test('the gate names three guideline files and the loop reads them', () => {
  const g = guidelinesOf(gate);
  assert.deepEqual(g.files, FILES);
  for (const f of FILES) assert.match(g.text, new RegExp(`guideline ${f}`));
});

test('a picture plan under the real list is given the guidelines and '
  + 'passes the gate; the render is reached', async () => {
  const asked = [], renders = [];
  const a = await generate(media(), { config: config(false),
    model: fakeModel({}, asked), render: fakeRender(renders) });
  // web design bans go to web work; a picture elsewhere is handed the
  // craft of pictures (4zi)
  assert.match(asked[0].task, /\[CRAFT picture-write/);
  const web = [];
  await generate(media({ service: 'website' }), { config: config(false),
    model: fakeModel({}, web), render: fakeRender([]) });
  assert.match(web[0].task, /\[DATA guideline docs\/standards\/ui-bans.md/);
  assert.deepEqual(renders.map((r) => r.stage), ['draft', 'final']);
  assert.equal(a.content, 'render of draft v2');
});

test('planted: a plan that lists no guideline file is refused', () => {
  const r = premake({ kind: 'pictures', madeBy: 'gateway', inputs: [],
    prompt: 'a loaf' }, { config: gate });
  assert.equal(r[0].rule, 'checklist');
  assert.match(r[0].why, /no answer for the guideline files/);
});

test('a text job is not given the guidelines', async () => {
  const asked = [];
  await generate(job(), { config: config(false),
    model: fakeModel({}, asked) });
  assert.doesNotMatch(asked[0].task, /DATA guideline/);
});

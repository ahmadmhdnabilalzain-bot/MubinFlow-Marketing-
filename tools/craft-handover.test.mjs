// LEDGER 4zi: whoever writes or judges a picture or a film shot is
// handed the craft pages of that work; a missing section turns this red.
// No model is called.
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { craftFor, craftMap, jobCraft, markOf, ROOT, sectionOf }
  from './lib/craft-handover.mjs';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, fakeRender, job } from
  './lib/gen-loop-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';

const MEDIA = ['picture', 'film'];
const sites = JSON.parse(fs.readFileSync(
  `${ROOT}/org/gen-loop-sites.json`));

async function asked(over) {
  const log = [];
  await generate(job({ premakeConfig: openGate(), madeBy: 'gateway',
    ...over }), { config: config(false), model: fakeModel({}, log),
    render: fakeRender() });
  return Object.fromEntries(log.map((c) => [c.step, c.task]));
}

test('the loop hands every media maker and judge its pages', async () => {
  for (const kind of MEDIA) {
    const t = await asked({ kind });
    const model = craftMap().defaultModel[kind];
    assert.equal(model, kind === 'film' ? 'muse_video_2_0'
      : 'nano_banana_3');
    assert.ok(t.draft.includes(markOf(`${kind}-write`, model)), kind);
    assert.ok(t.review.includes(markOf(`${kind}-judge`, model)), kind);
    assert.ok(t.adjust.includes(markOf(`${kind}-write`, model)), kind);
  }
  assert.equal(jobCraft({ kind: 'text' }), null);
});

test('every picture and film call site goes through a hand-over', () => {
  const files = sites.routes.filter((r) => MEDIA.includes(r.kind))
    .flatMap((r) => r.files);
  assert.ok(files.length >= 5);
  for (const f of files) {
    const src = fs.readFileSync(`${ROOT}/${f}`, 'utf8');
    assert.match(src,
      /generateWith|generate\(|peopleShot|previewOne|falDoor/, f);
  }
});

test('the maker page follows the model that renders', () => {
  const nano = craftFor({ work: 'picture-write' });
  const muse = craftFor({ work: 'film-write', model: 'muse_video_2_0' });
  assert.ok(nano.files.some((f) => f.endsWith('nano-banana-3.md')));
  assert.ok(muse.files.some((f) => f.endsWith('video-muse.md')));
  assert.ok(!muse.files.some((f) => f.endsWith('nano-banana-3.md')));
  // 4zo: never a stop; the gap is named, and no shipped work has one
  assert.match(craftFor({ work: 'picture-write', model: 'x1' }).missing
    .join(), /no maker page/);
  for (const work of Object.keys(craftMap().works)) {
    assert.deepEqual(craftFor({ work }).missing, [], work);
  }
});

test('web design bans go to web work only', async () => {
  const gate = { ...openGate(), requiredGuidelines:
    ['docs/standards/ui-bans.md'] };
  const bans = /DATA guideline docs\/standards\/ui-bans\.md/;
  const social = await asked({ kind: 'picture', premakeConfig: gate,
    checklist: gate.requiredGuidelines });
  assert.match(social.draft, /segment /);
  assert.doesNotMatch(social.draft, bans);
  const src = fs.readFileSync(`${ROOT}/tools/lib/gen-loop.mjs`, 'utf8');
  assert.match(src, /isWeb\(ctx\.job\) \? g\.text : ""/);
});

test('a renamed section is an error, never an empty hand-over', () => {
  assert.throws(() => sectionOf('## A\nx', 'B', 'f.md'), /no section/);
  assert.equal(sectionOf('## A\nx\n### a1\ny\n## B\nz', 'A', 'f'),
    '## A\nx\n### a1\ny');
});

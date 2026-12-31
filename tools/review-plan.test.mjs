// W-REVIEW plan: each test shows one bug found reading the plan-trace
// and ad-script work cold. Plain node: no model, no file, no spend.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shapeFaults } from './lib/script-shapes.mjs';
import { picturePromptFaults } from './lib/plan-picture.mjs';
import { coverage } from './lib/plan-words.mjs';
import { sheetOf, sheetReasons } from './lib/plan-sheet.mjs';
import { planFaults } from './lib/plan-trace.mjs';
import { checkScript } from './ad-script-check.mjs';
import { GOOD } from './lib/ad-script-fixtures.mjs';

const BEATS = ['hook', 'problem', 'solution', 'proof', 'cta'];
const ad = (secs, over = {}) => ({ shape: 'ad', length: 60,
  shots: secs.map((s) => ({ scene: 'x', seconds: s })),
  beats: BEATS.map((b, i) => ({ beat: b, shots: [`s${i + 1}`] })),
  ...over });

test('shape: a plan that runs 47 s of a stated 60 s is cut short', () => {
  // every beat starts inside its window, so only the total can fail
  const f = shapeFaults(ad([3, 12, 12, 12, 8]));
  assert.ok(f.some((x) => /47 s.*60 s|stated length/.test(x)), f.join());
});
test('shape: a plan that fills the stated length passes', () => {
  assert.deepEqual(shapeFaults(ad([3, 15, 15, 17, 10])), []);
});
test('shape: a named shape on a `script` film is a reason, not a '
  + 'crash', () => {
  const film = { shape: 'ad', length: 30, script: ['a scene'],
    beats: ad([3, 6, 6, 6, 6]).beats };
  const f = shapeFaults(film);
  assert.ok(f.length > 0 && f.every((x) => typeof x === 'string'));
});
test('shape: the name the writer is told (short-film) is accepted', () => {
  const film = { shape: 'short-film', length: 30,
    shots: [{ seconds: 10 }, { seconds: 10 }, { seconds: 10 }],
    beats: ['setup', 'turn', 'payoff'].map((b, i) => ({ beat: b,
      shots: [`s${i + 1}`] })) };
  assert.deepEqual(shapeFaults(film), []);
  assert.deepEqual(shapeFaults({ ...film, shape: 'short film' }), []);
});
test('planFaults: a script film that names a shape does not throw',
  () => {
    const w = { kind: 'reel', film: { shape: 'ad', length: 30,
      script: ['a scene'], beats: ad([3, 6, 6, 6, 6]).beats } };
    assert.ok(Array.isArray(planFaults(w)));
  });

test('picture: a prompt that drops the product is refused', () => {
  const w = { picture: 'a gold ring on velvet' };
  const f = picturePromptFaults(w, 'gold on velvet, soft light');
  assert.ok(f.some((x) => /ring/.test(x)), f.join());
});
test('picture: a full prompt that holds the plan passes', () => {
  const w = { picture: 'a gold ring on velvet' };
  assert.deepEqual(picturePromptFaults(w,
    'A gold ring on velvet, soft window light, 85 mm, no text'), []);
});
test('words: a plural or a past form is the same word', () => {
  assert.equal(coverage('a cake on a table', 'cakes on tables'), 1);
  assert.equal(coverage('a closed door', 'the door is close'), 1);
  assert.equal(coverage('a baker baking', 'bakers bake'), 1);
});

test('sheet: a made shot with no plan line is not a match', () => {
  const film = { shots: [{ id: 's1', seconds: 4 }, { id: 's2',
    seconds: 4 }] };
  const text = '0-4 s: a loaf on marble Direction: x\n'
    + '4-8 s: a hand Direction: y';
  const sheet = sheetOf({ film, plan: [{ scene: 'a loaf on marble' }],
    text });
  assert.notEqual(sheet.rows[1].status, 'match');
  assert.ok(sheetReasons(sheet).some((x) => /s2/.test(x)));
});
test('sheet: a planned shot the film never made is reported', () => {
  const film = { shots: [{ id: 's1', seconds: 4 }] };
  const text = '0-4 s: a loaf on marble Direction: x';
  const sheet = sheetOf({ film, plan: [{ scene: 'a loaf on marble' },
    { scene: 'a hand' }], text });
  assert.ok(sheetReasons(sheet).some((x) => /shot s2|plan shot 2/.test(x)),
    JSON.stringify(sheetReasons(sheet)));
});

test('script: a line of many words in zero seconds is too fast', () => {
  const s = structuredClone(GOOD.EXPLAINER);
  const l = s.body.find((x) => x.beat === 'proof') ?? s.body[0];
  l.say = 'one two three four five six seven eight nine ten';
  l.t1 = l.t0;
  const f = checkScript(s).filter((x) => x.rule === 'words-per-second');
  assert.ok(f.length > 0, JSON.stringify(checkScript(s)));
});

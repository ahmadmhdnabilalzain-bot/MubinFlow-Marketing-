// Plan trace (W-PLAN-TRACE): the free checks that keep a film plan, its
// prompts and its media in step. Plain node: no model, no file, no
// spend. The same checks run inside the order in plan-trace-seams.test.
import { isRuleRead, ruleAnswer } from './lib/rule-read-standin.mjs';
import { test } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { appliedFaults, claimsText } from './lib/plan-applied.mjs';
import { registerShapes, SHAPES, shapeFaults }
  from './lib/script-shapes.mjs';
import { promptTrace } from './lib/plan-prompt.mjs';
import { picturePromptFaults, pictureSheet } from './lib/plan-picture.mjs';
import { entriesOf, sheetOf, sheetReasons } from './lib/plan-sheet.mjs';
import { planShots } from './lib/social-genfilm-plan.mjs';
import { looksOf } from './lib/social-genfilm-look.mjs';
import { loopWriter, retrievedOf } from './lib/social-loop.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { carryRetrieved } from './lib/plan-trace-seams.mjs';

const ok = (id = 'a') => [{ id, how: 'as the segment orders' }];
const R = [{ id: 'social/craft', sha: 'x' }];

test('applied: an id the step did not retrieve is refused', () => {
  const w = { retrieved: R, film: { shots: [
    { scene: 's', applied: ok('social/craft') },
    { scene: 't', applied: ok('social/made-up') }] } };
  const f = appliedFaults(w);
  assert.equal(f.length, 1);
  assert.match(f[0], /shot 2.*"social\/made-up" is not a section/);
});
test('applied: a shot with no claim is refused once the step read '
  + 'sections', () => {
  const w = { retrieved: R, film: { shots: [{ scene: 's' }] } };
  assert.match(appliedFaults(w)[0], /shot 1: names no applied section/);
});
test('applied: a claim with a step that read nothing is refused', () => {
  const w = { film: { shots: [{ scene: 's', applied: ok('social/x') }] } };
  assert.match(appliedFaults(w)[0], /not a section this step retrieved/);
});
test('applied: no record and no claim is not a fault (older pieces)', () => {
  assert.deepEqual(appliedFaults({ film: { shots: [{ scene: 's' }] } }),
    []);
});
test('applied: the beats of a script and a picture piece are checked '
  + 'too', () => {
  const s = { retrieved: R, film: { script: ['a string beat'] } };
  assert.match(appliedFaults(s)[0], /shot 1: names no applied/);
  const p = { kind: 'post', retrieved: R };
  assert.match(appliedFaults(p)[0], /the post: names no applied/);
  assert.deepEqual(appliedFaults({ ...p, applied: ok('social/craft') }),
    []);
});
test('applied: a long how passes whole, an empty one is refused, and '
  + 'the claims are told to the reviewer', () => {
  const w = { retrieved: R, film: { shots: [{ scene: 's', applied: [{
    id: 'social/craft', how: 'x'.repeat(201) }] }] } };
  assert.deepEqual(appliedFaults(w), []);
  w.film.shots[0].applied[0].how = '';
  assert.match(appliedFaults(w)[0], /how is missing/);
  const v = { film: { shots: [{ scene: 's', applied: ok('social/craft') }],
    beats: [{ beat: 'hook', shots: ['s1'], applied: ok('social/craft') }] } };
  const t = claimsText(v);
  assert.match(t, /shot s1 applied social\/craft/);
  assert.match(t, /beat hook applied social\/craft/);
  assert.match(t, /Check each claim/);
});

const AD = (o = {}) => ({ shape: 'ad', length: 20, shots: [{ seconds: 3 },
  { seconds: 4 }, { seconds: 4 }, { seconds: 4 }, { seconds: 5 }],
beats: ['hook', 'problem', 'solution', 'proof', 'cta'].map((beat, i) => ({
  beat, shots: [`s${i + 1}`] })), ...o });
test('shape: a plan with the beats in order and in time is accepted', () => {
  assert.deepEqual(shapeFaults(AD()), []);
  assert.deepEqual(shapeFaults({ shots: [] }), []);
});
test('shape: a missing or misplaced beat is refused', () => {
  const f = AD();
  f.beats.pop();
  assert.match(shapeFaults(f)[0], /beats hook, problem, solution/);
  const g = AD();
  [g.beats[1], g.beats[2]] = [g.beats[2], g.beats[1]];
  assert.match(shapeFaults(g)[0], /in that order/);
});
test('shape: timings outside the stated length or the beat are '
  + 'refused', () => {
  assert.match(shapeFaults(AD({ length: 15 }))[0], /runs 20 s; the stated/);
  const hook = AD({ shots: [{ seconds: 5 }, { seconds: 3 }, { seconds: 4 },
    { seconds: 4 }, { seconds: 4 }] });
  assert.ok(shapeFaults(hook).some((x) => /hook runs 5 s; at most 3/
    .test(x)));
  const late = AD({ length: 30 });
  assert.ok(shapeFaults(late).some((x) => /beat cta starts at 15 s/
    .test(x)));
});
test('shape: beats must take the shots in whole runs', () => {
  const f = AD();
  f.beats[1].shots = ['s3'];
  assert.match(shapeFaults(f)[0], /next whole run of shots/);
  assert.match(shapeFaults(AD({ shape: 'saga' }))[0], /one of ad,/);
  assert.match(shapeFaults(AD({ length: 80 }))[0], /states `length`/);
});
test('shape: a registered shape replaces the stub by name', () => {
  const was = SHAPES.ad;
  registerShapes({ ad: [{ id: 'hook', start: [0, 0] },
    { id: 'cta', start: [0, 1] }] });
  assert.match(shapeFaults(AD())[0], /beats hook, cta/);
  registerShapes({ ad: was });
  assert.deepEqual(shapeFaults(AD()), []);
});

async function shotOf(film) {
  const plan = await looksOf({ plan: planShots(film), d: {} });
  return plan.shots[0];
}
const FILM = { speaker: { look: 'A baker in a plain apron', voice: {
  id: 'v', language: 'en' } }, shots: [{ scene: 'Hands lift a warm loaf '
  + 'from the oven tray', seconds: 4 }] };
test('prompt: what the plan asked reaches the prompt, and the shot id '
  + 'is kept', async () => {
  const s = await shotOf(FILM);
  const call = { prompt: `${s.scene} Vertical film, no text on screen.`,
    start: Buffer.from('x') };
  const t = promptTrace({ s, film: FILM, planned: FILM.shots[0], call });
  assert.deepEqual(t.faults, []);
  assert.equal(t.shot, 's1');
});
test('prompt: a person or words on screen the plan did not ask for are '
  + 'named', async () => {
  const s = await shotOf(FILM);
  const t = (extra) => promptTrace({ s, film: FILM, planned: FILM.shots[0],
    call: { prompt: `${s.scene} ${extra} Vertical film, no text on `
      + 'screen.' } }).faults.join('|');
  assert.match(t('A woman and a man watch.'), /adds 2 person word/);
  assert.match(t('A banner with a slogan hangs.'), /words on screen.*banner/);
  assert.match(t('Gold sparkles.'), /holds words the plan did not ask for/);
});
test('prompt: a dropped light, a dropped camera or a lost line is '
  + 'named', async () => {
  const s = await shotOf(FILM);
  const bare = promptTrace({ s, film: FILM, planned: FILM.shots[0],
    call: { prompt: 'Hands lift a warm loaf from the oven tray.' } });
  assert.ok(bare.faults.some((x) => /no camera move/.test(x)));
  assert.ok(bare.faults.some((x) => /no light/.test(x)));
  const film = { ...FILM, shots: [{ scene: 'She greets the camera',
    seconds: 4, line: 'Fresh from the oven.' }] };
  const sp = await shotOf(film);
  const t = promptTrace({ s: sp, film, planned: film.shots[0],
    voiceText: 'Something else', call: { prompt: 'x' } });
  assert.ok(t.faults.some((x) => /planned line is not in the voice/
    .test(x)));
});
test('prompt: the retake suffix is the retake\'s own, not drift', async () => {
  const s = await shotOf(FILM);
  const s2 = { ...s, scene: `${s.scene} Keep the hands steady.` };
  const call = { prompt: `${s2.scene} Vertical film, no text on screen.` };
  assert.deepEqual(promptTrace({ s: s2, film: FILM, planned: FILM.shots[0],
    call }).faults, []);
});

const TXT = '0.0-3.0 s: Hands lift a warm loaf from the oven tray Direction:'
  + ' x.\n3.0-7.0 s: A row of loaves cools on a marble counter Direction: '
  + 'x.';
const mades = [{ id: 's1', seconds: 3 }, { id: 's2', seconds: 4 }];
test('sheet: entries are read from the description text', () => {
  assert.equal(entriesOf(TXT).length, 2);
  assert.deepEqual(entriesOf('WRITTEN DESCRIPTION'), []);
});
test('sheet: match, partial (a failed mouth measure) and missing', () => {
  const plan = [{ scene: 'Hands lift a warm loaf from the oven tray',
    seconds: 3 }, { scene: 'The baker boxes two loaves with a paper '
    + 'strip', seconds: 4 }];
  plan[1].scene = 'The baker ties a ribbon round a cake box';
  const film = { shots: mades, checks: {} };
  const s = sheetOf({ film, plan, text: TXT });
  assert.deepEqual(s.rows.map((r) => r.status), ['match', 'missing']);
  assert.match(sheetReasons(s)[0], /shot s2 of the plan is missing/);
  const spoken = { shots: [{ ...mades[0], spoken: true }, mades[1]],
    checks: { sync: { verdict: 'fail' } } };
  const p = sheetOf({ film: spoken, plan, text: TXT });
  assert.equal(p.rows[0].status, 'partial');
  assert.equal(p.rows[0].measure.sync, 'fail');
});
test('sheet: a description with no timed entry is unchecked, never '
  + 'missing', () => {
  const s = sheetOf({ film: { shots: mades }, plan: [{ scene: 'a' },
    { scene: 'b' }], text: 'WRITTEN DESCRIPTION' });
  assert.deepEqual(s.rows.map((r) => r.status), ['unchecked',
    'unchecked']);
  assert.deepEqual(sheetReasons(s), []);
});
test('sheet: a long entry over the next shot is not that shot\'s '
  + 'picture', () => {
  const text = '0.0-7.0 s: Hands lift a warm loaf from the oven tray '
    + 'Direction: x.';
  const plan = [{ scene: 'Hands lift a warm loaf from the oven tray' },
    { scene: 'Hands lift a warm loaf from the oven tray' }];
  const s = sheetOf({ film: { shots: mades }, plan, text });
  assert.equal(s.rows[0].status, 'match');
  assert.equal(s.rows[1].status, 'match');
});

test('picture: a full prompt that adds a person or writing is named; a '
  + 'ban is not an ask', () => {
  const w = { picture: 'Loaves on marble in morning light' };
  assert.deepEqual(picturePromptFaults(w, 'Loaves on warm marble in '
    + 'soft morning light, no text, no people'), []);
  const f = picturePromptFaults(w, 'Loaves on marble in morning light '
    + 'with a crowd and a headline');
  assert.ok(f.some((x) => /adds a person/.test(x)));
  assert.ok(f.some((x) => /words in the picture/.test(x)));
  assert.ok(picturePromptFaults(w, 'A street at night')
    .some((x) => /does not hold the picture/.test(x)));
});
test('picture: the sheet marks an item the picture does not show', () => {
  const w = { picture: 'Loaves on marble in morning light' };
  assert.equal(pictureSheet(w, 'Loaves on warm marble in morning light')
    .missing.length, 0);
  const s = pictureSheet(w, 'A bare marble counter, empty');
  assert.equal(s.missing.length, 1);
  assert.match(s.reasons[0], /picture: the plan's picture is missing/);
});

const POST = { kind: 'post', platform: 'instagram', day: '2026-12-28',
  picture: 'Loaves on marble in morning light',
  caption: { en: 'Bread at 7 am.', ar: 'خبز منذ السابعة.' } };
const segs = (t) => [...t.matchAll(/## segment (\S+)/g)].map((m) => m[1]);
test('retrieved: the writer keeps the sections of its own step record '
  + 'on every piece, and no others', async () => {
  let carried = '';
  const ask = async (c) => {
    if (isRuleRead(c)) return { text: ruleAnswer(c.task), costUsd: 0,
    model: c.model };
    carried = c.carried; return { model: c.model,
    text: c.step === 'review' ? JSON.stringify({ adjustments: [],
      checked: segs(c.carried).map((id) => ({ segment: id,
        reason: 'read' })) }) : JSON.stringify([POST]) }; };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'plan-trace-'));
  const write = loopWriter(ask, { folder: { dir }, config: {
    ...loopConfig(), reviewHold: { held: false, rule: '4ts' } } });
  const [w] = await write({ business: 'K', languages: ['en'] }, ['2026-12-28'],
      'ig');
  assert.deepEqual(w.retrieved.map((r) => r.id), segs(carried));
  assert.ok(w.retrieved.length > 0 && w.retrieved.every((r) => r.sha));
  assert.deepEqual(retrievedOf({ sections: [{ id: 'a', sha: 'b' }] }),
    [{ id: 'a', sha: 'b' }]);
});
test('retrieved: a repair or a revision keeps the list the model never '
  + 'writes', async () => {
  const a = carryRetrieved({ repair: async () => ({ kind: 'post' }),
    revise: async () => ({ kind: 'post', retrieved: [] }) });
  const old = { retrieved: R };
  assert.deepEqual((await a.repair({}, old, [])).retrieved, R);
  assert.deepEqual((await a.revise({}, old, 'x')).retrieved, []);
  assert.deepEqual(Object.keys(carryRetrieved({ write: 1 })), ['write']);
});

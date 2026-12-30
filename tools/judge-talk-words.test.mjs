// The maker's turn in a judging talk is its own words; where the run
// holds none, the hand-over is an event and nobody's speech.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import 'tsx';
import { judgeTalk, upSeats } from './lib/judge-talk.mjs';
import { options } from './lib/lettering-draw.mjs';
import { letterName } from './lib/lettering-pick.mjs';
import { deps, scratch } from './lib/interaction-testkit.mjs';
import { interactionStep, PLAN_DOC }
  from './lib/website-interaction.mjs';
import fs from 'node:fs';
import os from 'node:os';
import { mediaTalk } from './lib/media-talk.mjs';
import { pairTalk } from './lib/pair-talk.mjs';
import path from 'node:path';
import { had } from './lib/had-testkit.mjs';

const maker = (t) => t.turns.filter((x) => x.by === t.to
  && x.kind !== 'confirm').map((x) => [x.kind, x.text]);
const up = upSeats(async () => had('I have it.'));

test('the designer answers in the reason it gave', async () => {
  const [first, second] = options('inter', 'Zaytoon');
  const picks = [[first, 'the cut leans like a leaf'],
    [second, 'the join keeps both letters']];
  const talks = [];
  let looked = 0;
  const got = await letterName({ name: 'Zaytoon', face: 'inter', talks, up,
    judge: async () => ((looked += 1) > 1
      ? { ok: true, reasons: ['reads at once'] }
      : { ok: false, reasons: ['thin'] }),
    ask: async () => {
      const [pick, why] = picks.shift();
      return JSON.stringify({ choice: pick.id, why });
    } });
  assert.equal(got.ok, true, got.faults?.join());
  assert.deepEqual(maker(talks[0]).at(-1),
    ['answer', 'the join keeps both letters']);
});

test('a new version nobody spoke for is an event', async () => {
  const talks = [];
  const run = (settled) => judgeTalk(talks, { base: 'p/pair',
    material: () => 'the pair',
    channel: 'pair-judge', opener: 'creative-director',
    answerer: 'logo-designer', event: 'opener',
    about: 'A piece was handed over to be judged.',
    up, look: async () => ({ settled,
      words: settled ? 'it beats the rival' : 'it falls short' }) });
  await run(false);
  await run(true);
  assert.deepEqual(maker(talks[0]).map(([k]) => k), ['event', 'event']);
  assert.doesNotMatch(JSON.stringify(talks), /made again by its maker/);
});

test('the plan writer\'s own line is its turn', async (t) => {
  const { ctx, dir } = scratch(t);
  let n = 0;
  const base = deps();
  const plan = JSON.parse((await base.ask({ name: 'adjust', task:
    'Apply every adjustment', system: '' })).text);
<<<<<<< HEAD
  const d = deps(entries(), { review: () => ((n += 1) > 1
    ? { score: 95, adjustments: [], words: 'It holds up now.' }
||||||| merged common ancestors
  const d = deps(entries(), { review: () => ((n += 1) > 1
    ? { score: 95, adjustments: [] }
=======
  const d = deps({ review: () => ((n += 1) > 1
    ? { score: 95, adjustments: [] }
>>>>>>> origin/claude/w-fourth-join
    : { score: 60, adjustments: [{ what: 'x', where: 'press',
      rule: 'way back' }] }),
  adjust: () => ({ ...plan, answer: 'I added a way back on press.' }) });
  const got = await interactionStep(ctx, d);
  assert.equal(got.ok, true, got.message);
  const [talk] = JSON.parse(fs.readFileSync(path.join(dir, PLAN_DOC),
    'utf8')).record.talks;
  assert.deepEqual(maker(talk).at(-1),
    ['answer', 'I added a way back on press.']);
  assert.equal(got.plan.answer, undefined);
});

test('a judging talk opens on the judge\'s finding, not a label',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-'));
    const pair = path.join(dir, 'pair.json');
    fs.writeFileSync(pair, '{}');
    const talk = await pairTalk(pair, { brief: 'b', piece: 'p', round: 1,
      outcome: 'lose', falls: [{ criterion: 'originality' }],
      reasons: { verdict: ['The rival mark is', 'the more original.'] } },
    { maker: 'logo-designer', say: async () => 'I have it.' });
    const media = await mediaTalk({ a: { job: 'J-1', step: 'cut',
      out: path.join(dir, 'r.md'), role: 'creative-director',
      maker: 'graphic-designer', media: ['x/film.mp4'],
      piece: 'item-1' }, returned: true,
    text: 'The cut lands late.', say: async () => 'I have it.' });
    for (const t of [talk, media.talk]) {
      assert.deepEqual(t.turns.map((x) => [x.kind, x.by === t.to]),
        [['event', true], ['again', false]]);
    }
    assert.equal(talk.turns[1].text, 'The rival mark is the more original.');
    assert.match(media.talk.turns[1].text, /lands late/);
    assert.match(media.talk.turns[0].text, /film\.mp4/);
  });

test('a pair verdict with no sentence is asked of the judge', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-'));
  const pair = path.join(dir, 'pair.json');
  fs.writeFileSync(pair, '{}');
  const talk = await pairTalk(pair, { round: 1, outcome: 'lose', falls: [] },
    { maker: 'logo-designer', say: async () =>
      '{"settled":false,"words":"Ours is flatter than the rival."}' });
  assert.equal(talk.turns[1].text, 'Ours is flatter than the rival.');
});

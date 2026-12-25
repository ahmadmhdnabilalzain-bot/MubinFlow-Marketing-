// The maker's turn in a judging talk is its own words; where the run
// holds none, the hand-over is an event and nobody's speech.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import 'tsx';
import { judgeTalk, upSeats } from './lib/judge-talk.mjs';
import { options } from './lib/lettering-draw.mjs';
import { letterName } from './lib/lettering-pick.mjs';
import { entries } from './lib/interaction-index.mjs';
import { deps, scratch } from './lib/interaction-testkit.mjs';
import { interactionStep, PLAN_DOC }
  from './lib/website-interaction.mjs';
import fs from 'node:fs';
import path from 'node:path';

const maker = (t) => t.turns.filter((x) => x.by === t.to
  && x.kind !== 'confirm').map((x) => [x.kind, x.text]);
const up = upSeats(async () => 'I have it.');

test('the designer answers in the reason it gave', async () => {
  const [first, second] = options('inter', 'Zaytoon');
  const picks = [[first, 'the cut leans like a leaf'],
    [second, 'the join keeps both letters']];
  const talks = [];
  let looked = 0;
  const got = await letterName({ name: 'Zaytoon', face: 'inter', talks, up,
    judge: async () => ((looked += 1) > 1 ? { ok: true }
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
    channel: 'pair-judge', opener: 'creative-director',
    answerer: 'logo-designer', about: 'our piece beside the rival\'s',
    answer: 'round 1', up, look: async () => ({ settled,
      words: settled ? 'it beats the rival' : 'it falls short' }) });
  await run(false);
  await run(true);
  assert.deepEqual(maker(talks[0]).map(([k]) => k), ['answer', 'event']);
  assert.doesNotMatch(JSON.stringify(talks), /made again by its maker/);
});

test('the plan writer\'s own line is its turn', async (t) => {
  const { ctx, dir } = scratch(t);
  let n = 0;
  const base = deps(entries());
  const plan = JSON.parse((await base.ask({ name: 'adjust', task:
    'Apply every adjustment', system: '' })).text);
  const d = deps(entries(), { review: () => ((n += 1) > 1
    ? { score: 95, adjustments: [] }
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

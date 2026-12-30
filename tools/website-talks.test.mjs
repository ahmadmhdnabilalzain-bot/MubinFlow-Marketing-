// The talks of the website build (LEDGER 5df, 5dg): no matter between two
// agents ends without the asker's own words; none is dropped by code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { matchDue, buildMatchProblems } from './lib/build-match.mjs';
import { buildTalks, ranked } from './lib/build-talk.mjs';
import { fileTalks } from './lib/talk-seat.mjs';
import { deps, scratch } from './lib/interaction-testkit.mjs';
import { builder, page, read, run, seat, world }
  from './lib/build-match-testkit.mjs';
import { interactionStep, PLAN_DOC }
  from './lib/website-interaction.mjs';
import { had,ruled as stands } from './lib/had-testkit.mjs';

const POINT = { what: 'x', where: 'press', rule: 'way back' };
const talksOf = (dir) => JSON.parse(fs.readFileSync(path.join(dir,
  PLAN_DOC), 'utf8')).record.talks;
const newConcept = (dir) => {
  const f = path.join(dir, 'concept.json');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8')
    .replace('Frames made for your face.', 'Frames made to be worn.'));
};

test('R4: a changed concept carries the open talk on, never drops it',
  async (t) => {
    const { ctx, dir } = scratch(t);
    const stopped = deps({ review: () => ({ score: 60,
      adjustments: [POINT] }), adjust: () => { throw new Error('stop'); } });
    assert.equal((await interactionStep(ctx, stopped)).ok, false);
    const [open] = talksOf(dir);
    assert.equal(open.state, 'open');
    newConcept(dir);
    const got = await interactionStep(ctx, deps());
    assert.equal(got.ok, true, `second run: ${got.message}`);
    const after = talksOf(dir);
    assert.equal(after[0].id, open.id);
    assert.equal(after[0].state, 'confirmed');
    assert.ok(after[0].turns.length > open.turns.length);
  });

test('R4: a new plan for a new concept gets its own talk', async (t) => {
  const { ctx, dir } = scratch(t);
  assert.equal((await interactionStep(ctx, deps())).ok, true);
  newConcept(dir);
  const d = deps();
  assert.equal((await interactionStep(ctx, d)).ok, true);
  const talks = talksOf(dir);
  assert.equal(talks.length, 2);
  assert.notEqual(talks[0].id, talks[1].id);
  assert.ok(d.calls.some((c) => c.name === 'review'));
});

test('R6: a new build is a fact on the talk, not words put in a mouth',
  async () => {
    const w = world();
    const r = await run(w, { ask: seat(['differs', 'match']) });
    assert.equal(r.ok, true, r.message);
    const [talk] = read(w.file).talks;
    assert.equal(talk.state, 'confirmed');
    const byMaker = talk.turns.filter((x) => x.by === 'web-developer');
    assert.deepEqual(byMaker.map((x) => x.kind), ['event', 'event']);
    assert.ok(byMaker.every((x) => /ready to compare/.test(x.text)));
  });

const ruled = (t) => t.state === 'confirmed'
  && t.turns.some((x) => x.kind === 'ruling');

test('R7: a refused repair ends in a ruling, not an open talk', async () => {
  const w = world();
  const r = await run(w, { ask: seat(['differs']) }, builder(w, [], true));
  assert.equal(r.ok, false);
  assert.deepEqual(read(w.file).talks.map(ruled), [true]);
});

test('R7: a repair that changes nothing ends in a ruling', async () => {
  const w = world();
  const b = builder(w);
  const inner = b.maker;
  b.maker = async (c) => {
    const made = await inner(c);
    fs.writeFileSync(path.join(w.dir, 'build', 'index.html'), page(1));
    return made;
  };
  const r = await run(w, { ask: seat(['differs']) }, b);
  assert.match(r.message, /built the same page/);
  assert.deepEqual(read(w.file).talks.map(ruled), [true]);
});

test('g: with no repair left the talk goes to the manager', async () => {
  const w = world();
  const r = await run(w, { ask: seat(['differs']) }, { maker: null });
  assert.equal(r.ok, false);
  assert.deepEqual(read(w.file).talks.map(ruled), [true]);
});

<<<<<<< HEAD
const GAP = { action: 'voice-over', is: 'a voice over', why: 'no guide' };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gap-talk-'));
const fill = ({ say, ask, readPage }) => {
  const dir = tmp();
  const file = path.join(dir, 'talks.json');
  return { talks: () => JSON.parse(fs.readFileSync(file, 'utf8')),
    done: fillGaps([GAP], { dir, say, ask, maker: 'film-editor',
      read: readPage, ...fileTalks(file) }) };
};

test('R9: what the manager rules changes what the maker is given',
  async () => {
    const say = async (_role, step) => (step === 'read'
      ? '{"settled":false,"words":"What pace?"}'
      : step === 'rule' ? stands('Read it slowly, one idea a breath.')
        : had('Noted.'));
    const got = await fill({ say, ask: async () => 'YES',
      readPage: async () => null }).done;
    assert.match(got.block, /manager ruled[\s\S]*one idea a breath/);
  });

test('R10: a dropped guide\'s writer hears why, answers, and is answered',
  async () => {
    const heard = [];
    const say = async (_role, step, task) => {
      if (step === 'answer') {
        heard.push(task);
        return 'The page gave no numbers; use the nearest guide.';
      }
      return '{"settled":true,"words":"I use the nearest guide."}';
    };
    const run = fill({ say, readPage: async () => 'a page about voices',
      ask: async (q) => (q.task.includes('one word') ? 'NO' : 'not json') });
    const got = await run.done;
    assert.ok(heard.some((x) => /refused/.test(x)), 'the writer was not told');
    const talk = run.talks().find((t) => t.channel === 'guide-dropped');
    assert.equal(talk.state, 'confirmed');
    assert.equal(talk.turns[0].kind, 'event');
    assert.match(got.block, /gave no numbers/);
  });

test('R16: a ruling lifts no differing headline: held with one row',
||||||| merged common ancestors
const GAP = { action: 'voice-over', is: 'a voice over', why: 'no guide' };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gap-talk-'));
const fill = ({ say, ask, readPage }) => {
  const dir = tmp();
  const file = path.join(dir, 'talks.json');
  return { talks: () => JSON.parse(fs.readFileSync(file, 'utf8')),
    done: fillGaps([GAP], { dir, say, ask, maker: 'film-editor',
      read: readPage, ...fileTalks(file) }) };
};

test('R9: what the manager rules changes what the maker is given',
  async () => {
    const say = async (_role, step) => (step === 'read'
      ? '{"settled":false,"words":"What pace?"}'
      : step === 'rule' ? stands('Read it slowly, one idea a breath.')
        : had('Noted.'));
    const got = await fill({ say, ask: async () => 'YES',
      readPage: async () => null }).done;
    assert.match(got.block, /manager ruled[\s\S]*one idea a breath/);
  });

test('R10: a dropped guide\'s writer hears why, answers, and is answered',
  async () => {
    const heard = [];
    const say = async (_role, step, task) => {
      if (step === 'answer') {
        heard.push(task);
        return 'The page gave no numbers; use the nearest guide.';
      }
      return '{"settled":true,"words":"I use the nearest guide."}';
    };
    const run = fill({ say, readPage: async () => 'a page about voices',
      ask: async (q) => (q.task.includes('one word') ? 'NO' : 'not json') });
    const got = await run.done;
    assert.ok(heard.some((x) => /refused/.test(x)), 'the writer was not told');
    const talk = run.talks().find((t) => t.channel === 'guide-dropped');
    assert.equal(talk.state, 'confirmed');
    assert.equal(talk.turns[0].kind, 'event');
    assert.match(got.block, /gave no numbers/);
  });

test('R16: a ruling to go on lets the step and the approval pass',
=======
test('R16: a ruling to go on lets the step and the approval pass',
>>>>>>> origin/claude/w-fourth-join
  async () => {
    const w = world();
    const r = await run(w, { ask: seat(['differs'], [], true) });
    assert.equal(r.ok, false);
    assert.equal(matchDue(read(w.file), w.file), true);
    const rows = read(w.file).approvals.filter((x) => x.kind === 'held');
    assert.equal(rows.length, 1, JSON.stringify(rows));
    assert.equal(rows[0].talk, rows[0].matter);
    assert.match(rows[0].why, /is ruled "stands", not lifted/);
    assert.match(rows[0].why, /a finding is defect/);
  });

test('R16: a ruling to stop keeps the build held', async () => {
  const w = world();
  const r = await run(w, { ask: seat(['differs'], [], false) });
  assert.equal(r.ok, false);
  assert.match(r.message, /after 2 repairs/);
  assert.equal(matchDue(read(w.file), w.file), true);
  // nothing after it: no approval, so no payment for it, and no more calls
  assert.match(buildMatchProblems(read(w.file), 3, w.file).join(),
    /differs from the approved/);
  const asked = [];
  const next = await run(w, { ask: seat(['match'], asked) });
  assert.equal(next.ok, false);
  assert.equal(asked.length, 0);
});

test('R17: a weakness of the concept is a talk with its signer',
  async () => {
    const w = world();
    const asked = [];
    const ctx = { file: w.file, jobNumber: 'J1', deps: { jobsRoot: w.dir,
      ask: async (q) => {
        asked.push(q.task);
        return { costUsd: 0, text:
          '{"settled":false,"words":"The idea is thin."}' };
      } } };
    await buildTalks(ctx, 'bar-compare', ranked({ record: 'a', weaker: true,
      returns: [{ seat: 'creative-director', why: 'no idea shows' }] }));
    const talk = read(w.file).talks.find((t) => t.to === 'creative-director');
    assert.equal(talk?.asker, 'managing-director');
    assert.ok(talk.turns.some((x) => x.text === 'The idea is thin.'));
    assert.match(asked.find((t) => t.startsWith('You signed')),
      /no idea shows/);
  });

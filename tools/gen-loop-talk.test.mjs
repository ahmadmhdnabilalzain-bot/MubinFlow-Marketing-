// The loop-review talk: real agent ids, and after three rounds a ruling
// by the manager above both, from that seat and its own instructions.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { generate } from './lib/gen-loop.mjs';
import { recordProblems } from './lib/gen-loop-record.mjs';
import { usageContext } from './lib/usage.mjs';
import { config, fakeModel, fakeRender, job }
  from './lib/gen-loop-testkit.mjs';
import { liftingText, ruled as stands }
  from './lib/had-testkit.mjs';

const read = (f) => JSON.parse(fs.readFileSync(
  new URL(`../org/${f}`, import.meta.url), 'utf8'));
const ROSTER = read('org.json').agents.map((a) => a.id);
const never = () => JSON.stringify({ settled: false, words: 'Still.' });

async function ruled(over = {}, extra = {}) {
  const seen = [];
  const saved = [];
  const fake = fakeModel({ confirm: never, ...over });
  // the two seats of a "stands" answer as real ones would
  const model = (c) => liftingText(c) ?? fake(c);
  const out = await generate(job(extra), { config: config(false),
    render: fakeRender(), part: { had: null, done: () => {},
      save: (p) => saved.push(structuredClone(p.record.talks)) },
    model: (c) => {
      seen.push({ ...c, role: usageContext()?.role });
      return model(c);
    } });
  return { out, seen, saved, talk: out.record.talks[0] };
}

test('every seat the loop can name is on the roster', () => {
  const { reviewers, makers } = read('gen-loop.json').talk;
  for (const id of [...reviewers, ...Object.values(makers)]) {
    assert.ok(ROSTER.includes(id), id);
  }
  assert.deepEqual(Object.keys(makers).sort(),
    [...read('gen-loop.json').kinds].sort());
});

test('the talk is between the reviewer seat and the job maker', async () => {
  const { talk } = await ruled({}, { madeBy: 'web-developer' });
  assert.equal(talk.asker, 'quality-reviewer');
  assert.equal(talk.to, 'web-developer');
  const code = await ruled({}, { madeBy: 'gateway' });
  assert.equal(code.talk.to, 'copywriter');
});

test('the ruling comes from the manager, with its own instructions',
  async () => {
    const { talk, seen } = await ruled();
    assert.equal(talk.ruler, 'managing-director');
    const call = seen.find((c) => c.step === 'rule');
    assert.equal(call.role, 'managing-director');
    assert.match(call.task, /you are managing-director/);
    const own = fs.readFileSync(new URL(
      '../skills/managing-director/SKILL.md', import.meta.url), 'utf8');
    assert.ok(call.task.includes(own.slice(-200)));
  });

test('each side is shown the mended text with the ruling', async () => {
  const { out, seen } = await ruled();
  for (const c of seen.filter((x) => ['have', 'ack'].includes(x.step))) {
    assert.match(c.task, /--- the text now ---\ndraft v2/);
  }
  assert.equal(out.content, 'draft v2');
});

test('a ruling the maker refuses delivers nothing', async () => {
  let n = 0;
  const adjust = () => JSON.stringify({ outcomes: [{ index: 0,
    status: (n += 1) > 3 ? 'refused' : 'applied', reason: 'no' }],
  text: 'draft v2' });
  const rule = () => stands('Keep draft v2.', false);
  await assert.rejects(ruled({ adjust, rule }), /ruling was not applied/);
});

test('the talk is saved after each move', async () => {
  const { saved, talk } = await ruled();
  // one a move after the opening, and one before each asking of the
  // reviewer and of each side: the asking is on file before it is made
  // and, of the two seats of the "stands", each answer and their verdict
  assert.equal(saved.length, talk.turns.length - 1 + 2 + 3 + 3);
  assert.equal(saved.at(-1)[0].state, 'confirmed');
  assert.equal(saved.at(-1)[0].lifted, true);
});

test('no version number or missing field lets a record through', async () => {
  const { out } = await ruled();
  const probe = (over) => recordProblems({ ...out.record, ...over },
    out.content).join('; ');
  for (const version of [1, undefined]) {
    assert.match(probe({ version, talks: [] }), /never confirmed/);
  }
  assert.match(probe({ talks: undefined }), /no talks on the record|never/);
});

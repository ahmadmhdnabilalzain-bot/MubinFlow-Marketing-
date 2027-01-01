// A turn from one agent to another is refused at the model door while a
// point of its kind is missing or a bare wish: the reasons go back whole to
// the same seat, and where it never holds them nothing is filed, the talk
// stays open and a row says who left what out.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { jobTalks } from './lib/had-testkit.mjs';
import { CONTENT, pointsOf } from './lib/talk-content.mjs';
import { pointed, pointsAsk, turnAsked, Unpointed }
  from './lib/talk-door.mjs';
import { asTalk } from './lib/paid-held.mjs';
import { FORM, seatTalk } from './lib/talk-say.mjs';
import { talkProblems } from './lib/talks.mjs';

/** Every point of `kind`, in words that name a thing. */
function full(kind) {
  const text = (p) => `the hero on page 2 (${p.id})`;
  const entry = (ps) => [Object.fromEntries(ps.map((p) => [p.id, text(p)]))];
  const { each } = CONTENT.kinds[kind];
  return { ...Object.fromEntries(pointsOf(kind).map((p) => [p.id, p.as
    ? entry(CONTENT.kinds[p.as].each.points) : text(p)])),
  ...each && { [each.field]: entry(each.points) } };
}

const WORDS = 'The hour is now on page 2, under the name, as agreed. '
  .repeat(30).trim();
const yes = (points) => JSON.stringify({ settled: true, words: WORDS,
  points });

/** A door over stand-in replies, in order; `tasks` as they were asked. */
function door(replies) {
  const tasks = [];
  const send = pointed(async (o) => {
    tasks.push(o.task);
    return { text: replies[Math.min(tasks.length, replies.length) - 1] };
  }, () => 'copywriter');
  return { send, tasks };
}

test('a whole turn passes, its words uncut and without the points',
  async () => {
    const d = door([yes(full('approval'))]);
    const got = await d.send({ system: FORM.confirm, task: 'the answer' });
    assert.deepEqual(JSON.parse(got.text), { settled: true, words: WORDS });
    assert.equal(d.tasks.length, 1);
    assert.match(d.tasks[0], /field named points/);
  });

/** The next call to the seat: on a talk whose note holds the refusal. */
const next = (d, e, o) => asTalk(() => d.send(o), { id: 't', turns: [{
  by: e.seat, kind: 'event', text: e.message, reply: e.reply }] });

test('a missing point goes back with its why at the next call', async () => {
  const short = { ...full('approval'), seen: 'good' };
  const d = door([yes(short), yes(full('approval'))]);
  const o = { system: FORM.confirm, task: 'the answer' };
  const e = await d.send(o).then(assert.fail, (x) => x);
  // one call: nothing is asked again in the same run
  assert.equal(d.tasks.length, 1);
  await next(d, e, o);
  assert.equal(d.tasks.length, 2);
  assert.match(d.tasks[1], /Sent back\. An approval must say: what was /);
  assert.ok(d.tasks[1].includes(`Your reply was: "${yes(short)}"`));
});

test('a seat that leaves them out is refused after one call', async () => {
  const d = door([yes({})]);
  await assert.rejects(d.send({ system: FORM.confirm, task: 'x' }),
    (e) => e instanceof Unpointed && e.seat === 'copywriter'
      && e.why.length >= pointsOf('approval').length);
  assert.equal(d.tasks.length, 1);
});

test('a reply that is no verdict at all files nothing and passes on',
  async () => {
    const d = door(['I cannot say.']);
    const got = await d.send({ system: FORM.confirm, task: 'x' });
    assert.equal(got.text, 'I cannot say.');
    assert.equal(d.tasks.length, 1);
  });

test('plain words carry their points on one last line', async () => {
  const task = 'You were asked to mend these points.';
  const d = door([WORDS, `${WORDS}\nPOINTS: ${
    JSON.stringify(full('work'))}`]);
  const e = await d.send({ task }).then(assert.fail, (x) => x);
  assert.equal((await next(d, e, { task })).text, WORDS);
  assert.equal(d.tasks.length, 2);
});

test('a client\'s reply and a work call ask for no points', async () => {
  assert.equal(turnAsked({ task: 'Answer the client\'s question.' }),
    undefined);
  assert.equal(turnAsked({ task: FORM.confirm, work: 'draft' }), undefined);
  const d = door(['Dear client, we open at nine.']);
  const got = await d.send({ task: 'Reply to the client.' });
  assert.equal(got.text, 'Dear client, we open at nine.');
  assert.match(pointsAsk({ json: true }), /changes: /);
  assert.doesNotMatch(pointsAsk({ json: true }), /"/);
});

/** One talk whose seats answer through the door. */
async function talk(replies) {
  const d = door(replies);
  const talks = jobTalks();
  const say = async (_seat, system, task) =>
    (await d.send({ system, task })).text;
  await seatTalk(talks, { say, id: 'direction/a#1', channel: 'direction',
    opener: 'copywriter', answerer: 'creative-director',
    about: 'Which hour?', answer: 'Nine.', again: async () => 'Nine.' });
  return { talks, tasks: d.tasks };
}

test('the talk files the points with the turn', async () => {
  const { talks } = await talk([yes(full('approval'))]);
  const last = talks[0].turns.at(-1);
  assert.equal(last.text, WORDS);
  assert.deepEqual(last.points, full('approval'));
  assert.deepEqual(talkProblems(talks), []);
});

test('nothing is filed for a seat that leaves them out; a row says who',
  async () => {
    const { talks, tasks } = await talk([yes({})]);
    assert.equal(tasks.length, 1);
    assert.equal(talks[0].turns.some((x) => x.text === WORDS), false);
    assert.equal(talks[0].state, 'answered');
    assert.match(talkProblems(talks)[0], /copywriter left out: Sent back/);
  });

/** The files that start a model themselves, so the door must be in them. */
function roundTheDoor(root, files) {
  return files.filter((f) => {
    const text = fs.readFileSync(path.join(root, f), 'utf8');
    return /import\s*\{[^}]*\b(spawnClaude|runClaude)\b/.test(text)
      && !/\bpointed\(/.test(text);
  });
}

const ROOT = new URL('..', import.meta.url).pathname;
// start a model for work that is no turn, each with why
const NO_TURN = {
  'tools/claude-seat.mjs': 'one seat command: a maker\'s draft and the '
    + 'second read\'s choice; neither files a turn of a talk',
};
const sites = () => JSON.parse(fs.readFileSync(
  path.join(ROOT, 'org/talk-channels.json'), 'utf8')).channels
  .filter((c) => c.road === 'tools').flatMap((c) => c.sites ?? []);

test('no channel calls a model round the door', () => {
  const found = roundTheDoor(ROOT, [...new Set(sites())]);
  assert.deepEqual(found.filter((f) => !NO_TURN[f]), []);
  assert.match(fs.readFileSync(path.join(ROOT, 'tools/lib/claude-ask.mjs'),
    'utf8'), /openAsk\(asDecided\(o\), pointed\(askOnce/);
});

test('a channel planted round the door is found', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'door-'));
  fs.writeFileSync(path.join(root, 'round.mjs'),
    "import { runClaude } from './claude-run.mjs';\n");
  assert.deepEqual(roundTheDoor(root, ['round.mjs']), ['round.mjs']);
  fs.rmSync(root, { recursive: true, force: true });
});

test('an answer asked as data is held to the points of an answer',
  async () => {
    const task = 'In "words", each in full: the answer.';
    const reply = (points) => JSON.stringify({ words: WORDS, points });
    const d = door([reply({}), reply(full('answer'))]);
    const e = await d.send({ task }).then(assert.fail, (x) => x);
    const got = await next(d, e, { task });
    assert.deepEqual(JSON.parse(got.text), { words: WORDS });
    assert.equal(d.tasks.length, 2);
  });

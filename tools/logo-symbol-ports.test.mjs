import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/logo-tsx.mjs';
import { judgePort, letterPort, picturePort, readPort } from
  './lib/logo-symbol-ports.mjs';
import { buildSymbolRequest } from './lib/logo-symbol.mjs';
import { shapePicture, standInGuide, standInIdea } from
  './lib/logo-symbol-sample.mjs';
import { config } from './lib/pre-make.mjs';
import { config as loop, emptyReview } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

/** The loop's seats: the draft answers `draft`, the review adjusts
 * nothing. `calls` collects every ask. */
const seats = (draft, calls = []) => async (c) => {
  calls.push(c);
  return c.step === 'review' && c.carried ? emptyReview(c)
    : { text: typeof draft === 'function' ? draft(c) : draft,
      model: c.model };
};

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ports-'));
const says = (text) => ({ d: { ask: async () => ({ text }) } });

test('the judge says yes only when it clearly does', async () => {
  const yes = await judgePort(says('{"verdict":"approve","reasons":[]}'))(
    { idea: {}, rubric: 'r' });
  assert.equal(yes.verdict, 'approve');
  const no = await judgePort(says('{"verdict":"reject","reasons":["x"]}'))(
    { idea: {}, rubric: 'r' });
  assert.equal(no.verdict, 'reject');
});

// unreadable is neither: asked again saying why, then the run stops
test('an unreadable judge is asked again, never read as a no', async () => {
  const replies = ['looks fine', 'Sure: {"verdict":"approve"}',
    '{"verdict":"approve","reasons":[]}'];
  const tasks = [];
  const d = { ask: async (c) => {
    tasks.push(c.task);
    return { text: replies[tasks.length - 1] };
  } };
  assert.equal((await judgePort({ d })({ idea: {}, rubric: 'r' })).verdict,
    'approve');
  assert.match(tasks[1], /could not be read/);
  await assert.rejects(judgePort(says('looks fine'))({ idea: {},
    rubric: 'r' }), /no answer could be read/);
});

test('the reader sends the picture and refuses an unclear answer',
  async () => {
    let call;
    const read = readPort({ d: { ask: async (c) => { call = c;
      return { text: '{"letters":"AB"}' }; } } });
    assert.equal(await read(Buffer.from('png')), 'AB');
    assert.equal(call.files[0].type, 'image/png');
    await assert.rejects(readPort(says('none'))(Buffer.from('x')),
      /no clear answer/);
  });

test('the picture port plans the fal call, one seed a candidate',
  async () => {
    const dir = tmp(), ran = [];
    const run = async (o) => { ran.push(o);
      return { bytes: shapePicture(0), costUsd: 0.06 }; };
    const open = { ...config(), visualMaking: { paused: false } };
    const { request } = buildSymbolRequest(standInIdea(0), 'nano_banana_3',
      standInGuide(tmp()));
    const picture = picturePort({ job: 'C-1-J1', dir, maxUsd: 1,
      d: { run, premake: open, loop: loop(false),
        ask: seats(request.body.prompt) } });
    await picture(request);
    await picture(request);
    assert.notEqual(ran[0].planId, ran[1].planId);
    assert.equal(fs.readdirSync(path.join(dir, 'symbols')).length, 2);
    // a review that changes nothing pays for no second picture
    assert.equal(ran.length, 2);
  });

test('a picture the loop holds is no symbol', async () => {
  const { request } = buildSymbolRequest(standInIdea(0), 'nano_banana_3',
    standInGuide(tmp()));
  const picture = picturePort({ job: 'C-1-J1', dir: tmp(), maxUsd: 1,
    d: { run: async () => ({ bytes: shapePicture(0), costUsd: 0.06 }),
      premake: { ...config(), visualMaking: { paused: false } },
      loop: loop(true), ask: seats(request.body.prompt) } });
  await assert.rejects(picture(request), /review held/);
});

test('the lettering is picked by one seat and judged on the drawing',
  async () => {
    const calls = [];
    const pick = (c) => `{"choice":"${/^([a-z]+-\d+):/m.exec(c.task)[1]}",`
      + '"why":"it suits the name well"}';
    const ask = seats((c) => (c.files?.length
      ? '{"verdict":"approve","reasons":["it reads at once"]}'
      : pick(c)), calls);
    const got = await letterPort({ d: { ask, loop: loop(false) } })({
      name: 'Mira', face: 'poppins', about: 'a cafe' });
    assert.equal(got.ok, true, got.faults?.join());
    // the pick is drafted and reviewed by the loop, then judged drawn
    assert.deepEqual(calls.map((c) => c.step), ['draft', 'review',
      'review']);
    assert.equal(calls.at(-1).files[0].type, 'image/png');
    assert.notEqual(calls[0].model, calls.at(-1).model);
  });

test('a lettering the judge does not clearly approve fails closed',
  async () => {
    const ask = (c) => (c.files?.length ? 'nice'
      : c.task.startsWith('Rule on') ? ruled('no', false)
      : c.task.startsWith('Say whether') ? had('I have it.')
      : c.task.includes('"settled"')
        ? '{"settled":false,"words":"It does not read."}'
      : `{"choice":"${/^([a-z]+-\d+):/m.exec(c.task)[1]}",`
        + '"why":"it suits the name well"}');
    // a paid order has its folder: its held talk files a row there
    const got = await letterPort({ job: 'J1', dir: tmp(), d: {
      ask: seats(ask, []), loop: loop(false) } })({ name: 'Mira',
      face: 'poppins' });
    assert.equal(got.ok, false);
  });

test('4px: the judge is told the order; the letter reader is not', async () => {
  const dir = tmp();
  const intake = path.join(dir, 'intake.json');
  fs.writeFileSync(intake, JSON.stringify({ brief: { Scope: 'Cafe Zed.' },
    deliverables: { list: ['logo'] } }));
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, JSON.stringify({ intake: { file: intake } }));
  const tasks = [];
  const d = { ask: async (c) => { tasks.push(c.task);
    return { text: '{"verdict":"approve","reasons":[],"letters":""}' }; } };
  await judgePort({ d, orderFile: order })({ idea: {}, rubric: 'r' });
  await readPort({ d, orderFile: order })(Buffer.from('png'));
  assert.match(tasks[0], /Cafe Zed/);
  assert.doesNotMatch(tasks[1], /Cafe Zed/);
});

// A talk ruled against its work hands the maker the ruling; only work that
// changed is filed as acted, and a composition is read by who asked.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { FORM } from './lib/talk-say.mjs';
import { composedTalk, reviewTalk } from './lib/picture-talk.mjs';
import { takeEdit } from './lib/concept-edit-talk.mjs';

const ORDER = 'move the title';
/** A hero step refused for ever, ruled against, then composed. */
function composedOrder(settled) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'composed-'));
  const file = path.join(dir, 'order.json');
  fs.mkdirSync(path.join(dir, 'docs'));
  const picture = { artifact: 'hero', role: 'graphic-designer',
    kind: 'make', round: 2, returns: 1, files: [path.join(dir, 'p.png')] };
  fs.writeFileSync(picture.files[0], 'p');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'O-1', talks: jobTalks(),
    records: [picture] }));
  const asked = [];
  const ask = async ({ task }) => {
    asked.push(task);
    if (task.startsWith(TALK_FORM.rule)) return { text: ruled(ORDER, false) };
    if (task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
    if (task.startsWith(FORM.confirm)) {
      return { text: JSON.stringify({ settled, words: 'As I read it.' }) };
    }
    return { text: 'I will compose it from the brand.' };
  };
  const flow = { main: async ([, at, recFile]) => {
    const order = JSON.parse(fs.readFileSync(at, 'utf8'));
    order.records.push(JSON.parse(fs.readFileSync(recFile, 'utf8')));
    fs.writeFileSync(at, JSON.stringify(order));
  } };
  return { file, asked, ctx: { file, step: 'hero', flow, made: picture,
    jobNumber: 'INT-w', deps: { ask, jobsRoot: dir } } };
}

/** Readings of new versions until the ruling is carried out. */
async function ruledOut(o) {
  for (let n = 0; n < 6; n += 1) {
    const talk = await reviewTalk(o.ctx,
      { version: `v${n}`, ok: false, points: ['the light is flat'] });
    if (talk?.acted) break;
  }
  const order = JSON.parse(fs.readFileSync(o.file, 'utf8'));
  return { talk: order.talks.at(-1),
    held: await composedTalk({ ...o.ctx, made: order.records.at(-1) }) };
}

test('the maker is given the ruling before the step is composed',
  async () => {
    const o = composedOrder(true);
    const { talk, held } = await ruledOut(o);
    assert.notEqual(held.ok, false);
    assert.ok(talk.acted);
    // both turns stand in the talk: the asker's yes and the maker's words
    const after = talk.turns.slice(talk.turns.findIndex((x) =>
      x.kind === 'ruling'));
    for (const [by, kind] of [['creative-director', 'confirm'],
      ['graphic-designer', 'answer']]) {
      assert.ok(after.some((x) => x.by === by && x.kind === kind), kind);
    }
    assert.ok(o.asked.some((t) => t.startsWith('The manager ruled that the '
      + 'picture') && t.includes(ORDER)));
  });

test('a composition the director turns down holds, and is read once',
  async () => {
    const o = composedOrder(false);
    const { talk, held } = await ruledOut(o);
    assert.equal(talk.acted, undefined);
    assert.equal(held.ok, false);
    assert.match(held.message, /held: .*As I read it\./);
    const before = o.asked.length;
    const made = JSON.parse(fs.readFileSync(o.file, 'utf8')).records.at(-1);
    assert.equal((await composedTalk({ ...o.ctx, made })).ok, false);
    assert.equal(o.asked.length, before);
  });

test('concept edit: a ruling buys one edit, told the ruling', async () => {
  const before = [{ id: 'a', headline: 'one' }];
  const told = [];
  let n = 0;
  let isRuled = false;
  const say = async (_agent, task) => {
    if (task.startsWith(TALK_FORM.have)) return had('I have it.');
    if (task.startsWith(TALK_FORM.rule)) {
      isRuled = true;
      return ruled(ORDER, false);
    }
    // the director takes the edit made under the ruling
    if (isRuled) return '{"settled":true,"words":"It reads plainer."}';
    return '{"settled":false,"words":"Put it back."}';
  };
  const got = await takeEdit('J', before, [{ id: 'a', headline: 'two' }],
    { talks: jobTalks() }, { say, redo: async (list) => {
      n += 1;
      if (isRuled) told.push(...list);
      return [{ id: 'a', headline: `try ${n}` }];
    } });
  assert.deepEqual(told, [`The ruling to follow: ${ORDER}`]);
  assert.deepEqual(got, [{ id: 'a', headline: `try ${n}` }]);
});

test('concept edit: a rework that changes nothing gives the five back',
  async () => {
    const before = [{ id: 'a', headline: 'one' }];
    const after = [{ id: 'a', headline: 'two' }];
    let isRuled = false;
    const say = async (_agent, task) => {
      if (task.startsWith(TALK_FORM.have)) return had('I have it.');
      if (task.startsWith(TALK_FORM.rule)) {
        isRuled = true;
        return ruled(ORDER, false);
      }
      return JSON.stringify({ settled: isRuled, words: 'As I read it.' });
    };
    const file = { talks: jobTalks() };
    const got = await takeEdit('J', before, after, file, { say,
      redo: async () => after });
    assert.deepEqual(got, before);
    assert.ok(file.talks[0].acted);
  });

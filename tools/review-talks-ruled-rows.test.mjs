// A talk ruled against its work hands the maker the ruling; only work that
// changed is filed as acted. A ruled picture is made once more, not dropped.
import { wordsOf } from './lib/refused-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { FORM } from './lib/talk-say.mjs';
import { reviewTalk } from './lib/picture-talk.mjs';
import { takeEdit } from './lib/concept-edit-talk.mjs';

const ORDER = 'move the title';
/** A first picture, refused and ruled against, with its new one unbought. */
function ruledOrder() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-make-'));
  const file = path.join(dir, 'order.json');
  const picture = { artifact: 'hero', role: 'graphic-designer',
    kind: 'make', round: 1, files: [path.join(dir, 'p.png')] };
  fs.writeFileSync(picture.files[0], 'p');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'O-1', talks: jobTalks(),
    records: [picture] }));
  const ask = async ({ task }) => {
    if (task.startsWith(TALK_FORM.rule)) return { text: ruled(ORDER, false) };
    if (task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
    return { text: '{"settled":false,"words":"As I read it."}' };
  };
  const made = [];
  const make = async (c) => {
    made.push(c.remake.points);
    return { records: [{ ...picture, round: 2 }] };
  };
  const flow = { main: async ([, at, recFile]) => {
    const order = JSON.parse(fs.readFileSync(at, 'utf8'));
    order.records.push(JSON.parse(fs.readFileSync(recFile, 'utf8')));
    fs.writeFileSync(at, JSON.stringify(order));
  } };
  return { file, made, ctx: { file, step: 'hero', flow, made: picture,
    order: { records: [picture] }, jobNumber: 'INT-w',
    deps: { ask, make, jobsRoot: dir } } };
}

test('a ruling against buys one new picture, told the ruling', async () => {
  const o = ruledOrder();
  for (let n = 0; n < 4; n += 1) {
    await reviewTalk(o.ctx,
      { version: `v${n}`, ok: false, points: ['the light is flat'] });
  }
  assert.deepEqual(o.made.map((r) => r.map(wordsOf)), [[ORDER]]);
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
  assert.deepEqual(told.map(wordsOf),
    [`The ruling to follow: ${ORDER}`]);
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

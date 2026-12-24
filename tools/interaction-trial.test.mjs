// The playable trial: real browser frames of the first movement, judged by
// a stubbed director. Fails when the frames are not taken or a low score
// passes, or a third look is given.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { AFTER, film, trialOf } from './lib/interaction-trial.mjs';

const PLAN = { picked: 'i1', ideas: [{ id: 'i1' }], plan: {},
  behaviours: [{ id: 'o', trigger: 'press', target: '#s' }] };
const config = () => {
  const c = loopConfig();
  return { ...c, reviewHold: { ...c.reviewHold, held: false, lifts: [] } };
};
function built(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'trial-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'build'));
  const file = path.join(dir, 'build', 'index.html');
  fs.writeFileSync(file, '<!doctype html><html lang="en" dir="ltr"><head>'
    + '<title>x</title></head><body><button id="s" style="width:300px;'
    + 'height:200px;background:#123" onclick="this.style.background='
    + "'#f7c948'\">lamp</button></body></html>");
  return { dir, file };
}

test('frames are taken at rest, on the pointer and after the press',
  async (t) => {
    const { dir, file } = built(t);
    const frames = await film(file, PLAN, path.join(dir, 'f'));
    assert.equal(frames.length, 2 + AFTER.length);
    assert.ok(frames.every((f) => fs.statSync(f).size > 0));
  });

test('planted: an ordinary opening fails twice, then goes to our team',
  async (t) => {
    const { file } = built(t);
    let looks = 0;
    const deps = { loop: config(), ask: async (c) => { looks += 1;
      assert.ok(c.files.length >= 3);
      return { costUsd: 0, text: JSON.stringify({ score: 70, adjustments:
        [{ what: 'ordinary', where: 'press', rule: 'the idea' }] }) }; } };
    const check = trialOf({ jobNumber: 'INT-t', order: {} }, deps, PLAN);
    assert.match((await check(file)).join(), /scored 70: ordinary/);
    assert.match((await check(file)).join(), /scored 70/);
    assert.match((await check(file)).join(), /our own team/);
    assert.equal(looks, 2);
  });

test('a director who passes it leaves no fault', async (t) => {
  const { file } = built(t);
  const deps = { loop: config(), ask: async () => ({ costUsd: 0,
    text: JSON.stringify({ score: 95, adjustments: [{ what: 'x',
      where: 'y', rule: 'z' }] }) }) };
  assert.deepEqual(await trialOf({ jobNumber: 'j', order: {} }, deps,
    PLAN)(file), []);
});

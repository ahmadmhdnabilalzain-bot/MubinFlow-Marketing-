// A held film that a person releases must be talked over again: the row
// names `film-bar/<id>`, the talk it is about is `film-bar#<n>`.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { comparedWithBar, readBar } from './lib/film-bar.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const lines = (pass) => Object.fromEntries(readBar().aspects.map((a) =>
  [a.id, { pass, seen: pass ? `${a.id} is met` : `${a.id} is missing` }]));

function order() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-rel-'));
  const file = path.join(root, 'order.json');
  const dir = path.join(root, 'work');
  fs.mkdirSync(dir);
  fs.writeFileSync(file, '{"jobNumber":"J1"}');
  fs.writeFileSync(path.join(dir, 'p1.mp4'), 'take 1');
  return { file, dir, out: path.join(dir, 'p1.mp4') };
}

test('film-bar: releasing the held row reopens its talk', async () => {
  const at = order();
  let willing = false;
  let asked = 0;
  let captions = false;
  const barSay = async (_role, step) => {
    asked += 1;
    if (step === 'have') {
      return willing ? had('I have it.')
        : '{"confirmed":false,"words":"No."}';
    }
    if (step === 'rule') return ruled('Meet every line.', false);
    captions = !captions;
    return JSON.stringify({ words: 'I change the captions.', captions });
  };
  const run = (pass) => comparedWithBar({ out: at.out, id: 'p1', job: 'J1',
    dir: at.dir, d: { barSay,
      compareBar: async () => ({ aspects: lines(pass) }) } });
  const untilHeld = async () => {
    for (let n = 0; n < 6; n += 1) await run(false);
  };
  await assert.rejects(untilHeld(), /film held/i);
  const [row] = openRows(at.file, 'J1');
  assert.ok(row, 'the hold files a row');
  willing = true;
  await releaseRow(at.file, 'J1', { matter: row.matter,
    words: 'Look again.', by: 'account-manager' });
  const before = asked;
  await run(true).catch(() => {});
  assert.ok(asked > before, 'a released talk is taken up again');
});

test('film-bar: a release gives two fresh tries with the ruling whole',
  async () => {
    const at = order();
    const given = [];
    let n = 0;
    const barSay = async (_role, step, task) => {
      if (step === 'have') return had('I have it.');
      if (step === 'rule') return ruled('Meet every line.', false);
      given.push(String(task));
      n += 1;
      return JSON.stringify({ words: 'I change it.', captions: n % 2 === 0 });
    };
    let takes = 0;
    const run = async () => {
      fs.writeFileSync(at.out, `take ${takes += 1}`);
      return comparedWithBar({ out: at.out, id: 'p1', job: 'J1', dir: at.dir,
        d: { barSay, compareBar: async () => ({ aspects: lines(false) }) } });
    };
    /** Runs until the film is held again. */
    const untilHeld = async () => {
      for (let i = 0; i < 6; i += 1) {
        try { await run(); } catch (e) { return e.message; }
      }
      return assert.fail('never held');
    };
    assert.match(await untilHeld(), /Film held/);
    for (const release of [1, 2]) {
      const [row] = openRows(at.file, 'J1');
      await releaseRow(at.file, 'J1', { matter: row.matter,
        words: 'Try again.', by: 'account-manager' });
      given.length = 0;
      assert.match(await untilHeld(), /Film held/);
      const tries = given.filter((t) => t.includes('Meet every line.')
        && t.includes('the manager ruled'));
      assert.equal(tries.length, 2, `release ${release}: ${given.length}`);
      assert.equal(openRows(at.file, 'J1').length, 1);
    }
  });

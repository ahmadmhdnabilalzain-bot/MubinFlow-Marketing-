// The campaign directions over a "stands" one seat was silent on: a
// person's answer starts them again, the maker works once more, and the
// step goes on with no row left.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { had, lifting } from './lib/had-testkit.mjs';
import { makeDirections } from './lib/social-directions.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { atHome } from './lib/talk-home.mjs';
import { talksAt } from './lib/talks.mjs';
import { waitingAt } from './lib/waiting-work.mjs';

/** One order folder, the seats and the writer scripted. */
function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dir-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"jobNumber":"J1"}');
  let back = false, n = 0, fails = false;
  const seen = [];
  const say = async (_r, step, task) => {
    const t = String(task);
    const mark = lifting(t, 'mood');
    if (mark) {
      return t.startsWith('Below is a review you wrote') || back ? mark : '';
    }
    seen.push(step);
    if (t.includes('"stands"')) {
      return '{"stands":true,"words":"It stands."}';
    }
    if (t.includes('"confirmed"')) return had('I have it.');
    return back ? '{"settled":true,"words":"Good."}'
      : '{"settled":false,"words":"Not the buyer."}';
  };
  const options = ['Bread baked before sunrise', 'Cakes for office days',
    'A tasting box at your door'].map((s) => ({ say: s, why: 'fresh' }));
  const at = path.join(dir, 'direction-talks.json');
  const kept = () => {
    const k = talksAt(at);
    atHome(k.talks, { file: at, job: 'J1' });
    return k;
  };
  const ask = async () => {
    if (fails) throw new Error('the writer broke');
    n += 1;
    const now = back
      ? options.map((o) => ({ ...o, say: `${o.say} for buyers` })) : options;
    return { text: JSON.stringify({ options: now, pick: 1 }) };
  };
  const go = async () => {
    const k = kept();
    return makeDirections({ ask, model: 'm', brief: {}, say, talks: k.talks,
      save: k.save, order: 'J1', dir,
      beside: (x) => waitingAt(path.join(dir, `${x}-waiting.json`)) });
  };
  return { go, file, seen, made: () => n, back: () => { back = true; },
    fail: (v) => { fails = v; } };
}

test('a held "stands", a person answers, the directions go on once',
  async () => {
    const w = world();
    const { go, file, seen } = w;
    await assert.rejects(go(), /ruled "stands", not lifted/);
    assert.equal(openRows(file, 'J1').length, 1);
    w.back();
    const [row] = openRows(file, 'J1');
    await releaseRow(file, 'J1', { matter: row.matter,
      words: 'Speak to the buyer.', by: 'account-manager' });
    const made = w.made();
    seen.length = 0;
    assert.equal((await go()).options.length, 3);
    assert.equal(w.made(), made + 1, 'one make on the person\'s words');
    assert.equal(openRows(file, 'J1').length, 0);
    
  });

test('a released writer that fails never passes the step', async () => {
  const w = world();
  await assert.rejects(w.go(), /not lifted/);
  w.back();
  const [row] = openRows(w.file, 'J1');
  await releaseRow(w.file, 'J1', { matter: row.matter,
    words: 'Speak to the buyer.', by: 'account-manager' });
  w.fail(true);
  await w.go().catch(() => {});
  w.fail(false);
  await assert.rejects(w.go(), /held|not taken on|not acted/);
  assert.equal(openRows(w.file, 'J1').length, 1);
});

// LEDGER 5dp: a ruling that comes after the paid makes are used up holds
// the work: the next run buys nothing, the Account Manager has one row
// and the reason carries the ruling. Real film road, stand-in seats.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { comparedWithBar, readBar } from './lib/film-bar.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { fakePorts } from './lib/genfilm-fakes.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { peopleTalks } from './lib/people-talk.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-held-'));
const rows = (dir) => openRows(path.join(dir, 'order.json'));

const judge = async (c) => {
  if (c.task.startsWith(TALK_FORM.rule)) {
    return { text: ruled('Show no hands.', false) };
  }
  if (c.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
  return { text: '{"settled":false,"words":"The skin is waxy."}' };
};

test('a shot ruled on after both takes is held for the account manager',
  async () => {
    const dir = tmp();
    const log = [];
    const d = { ...fakePorts(log), talk: peopleTalks({ job: 'J-9', dir,
      ask: judge }), looksReal: async () => ({ believed: false,
      change: 'waxy' }) };
    const run = () => makeGenFilm({ w: { film: { shots: [
      { scene: 'a baker lifts a tray', seconds: 3 }] } },
    plate: Buffer.from('p'), id: 'p1', dir, d });
    const bought = () => log.filter((l) => l.name === 'shot').length;
    await run();
    await assert.rejects(run(), /ruled: Show no hands/);
    assert.equal(bought(), 2);
    assert.equal(rows(dir).length, 1);
    assert.equal(rows(dir)[0].to, 'account-manager');
    assert.match(rows(dir)[0].why, /ruled: Show no hands/);
    await assert.rejects(run(), /still refused/);
    assert.equal(bought(), 2);
    assert.equal(rows(dir).length, 1);
  });

test('a film ruled against the bar is held for the account manager',
  async () => {
    const dir = tmp();
    const out = path.join(dir, 'f.mp4');
    const bad = Object.fromEntries(readBar().aspects.map((a) => [a.id,
      { pass: false, seen: 'no sound on the pour' }]));
    let rulings = 0;
    const d = { compareBar: async () => ({ aspects: bad }),
      barSay: async (_role, step) => {
        if (step !== 'rule') return had('I have the ruling.');
        rulings += 1;
        return ruled('Record the pour sound.', false);
      } };
    const run = async (n) => {
      fs.writeFileSync(out, `film ${n}`);
      return comparedWithBar({ out, id: 'x', dir, d, job: 'J-9' }).then(
        () => undefined,
        (e) => e);
    };
    let e;
    for (let n = 0; n < 5 && !e?.message.includes('ruled:'); n += 1) {
      e = await run(n);
    }
    assert.match(e.message, /ruled: Record the pour sound/);
    assert.equal(e.held?.to, 'account-manager');
    assert.equal(rows(dir).length, 1);
    assert.match(rows(dir)[0].why, /ruled: Record the pour sound/i);
    const after = await run(9);
    assert.match(after.message, /held against the bar/);
    assert.equal(rulings, 1);
    assert.equal(rows(dir).length, 1);
    const talks = JSON.parse(fs.readFileSync(path.join(dir, 'x-bar.json')))
      .talks;
    assert.equal(talks.length, 1);
  });

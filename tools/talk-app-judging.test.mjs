// The app's screens and directions reviews close nothing on a talk nobody
// confirmed: its one held row is filed, and after the late yes a rerun
// finishes with nothing made again. Seats are stand-ins; nothing is paid.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judged } from './lib/app-look/directions.mjs';
import { approved } from './lib/app-look/judging.mjs';
import { load, newOrder, save } from './lib/app-look/order.mjs';
import { contextOf } from './lib/app-look/seat.mjs';
import { releaseHeld } from './lib/talk-release.mjs';
import { standinSeat } from './lib/talk-standin.mjs';
import { lifting, toTalk } from './lib/had-testkit.mjs';

const FAULT = 'the ring is clipped';
/** A clipped ring is a fault of the crop; a request is no fault. */
const CLIPPED = { [FAULT]: 'crop', 'The ring is clipped': 'crop',
  'Say it again': 'none' };

/** An order folder with a picked direction; `state` is what seats see. */
function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'app-judge-'));
  const file = path.join(dir, 'order.json');
  newOrder(file);
  const order = load(file);
  order.records.push({ artifact: 'app-pick', role: 'owner', pick: 'a' });
  save(file, order);
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'app-directions.json'),
    JSON.stringify({ directions: [{ id: 'a', name: 'A', idea: 'rings' }] }));
  fs.writeFileSync(path.join(dir, 'home.jpg'), 'picture');
  const state = { yes: false, makes: 0 };
  const faults = (id) => (state.makes ? {} : { [id]: [FAULT] });
  const answer = (task) => {
    const lift = lifting(task, CLIPPED);
    if (lift) return lift;
    if (/"confirmed"/.test(task) && !state.yes) {
      return '{"confirmed":false,"words":"Say it again."}';
    }
    if (/"settled":true\|false/.test(task)) {
      return JSON.stringify({ settled: state.yes,
        words: state.yes ? 'My word.' : 'The ring is clipped.' });
    }
    if (/"stands"|"confirmed"/.test(task)) return toTalk(task, 'Agreed.');
    if (/Three directions/.test(task)) {
      return JSON.stringify({ faults: { a: [], b: [], c: [], ...faults('a') },
        shows: { a: 'rings', b: 'x', c: 'y' } });
    }
    if (/Finished screens/.test(task)) {
      // every part put is answered by name, and no other
      const ids = /\{"faults": \{(.*?)\}/.exec(task)[1].match(/"[\w-]+"/g)
        .map((id) => JSON.parse(id));
      const found = Object.fromEntries(ids.map((id) => [id, []]));
      return JSON.stringify({ faults: { ...found,
        ...(ids.includes('home') ? faults('home') : {}) } });
    }
    return standinSeat('Understood.')('', task);
  };
  const ctx = () => contextOf(file, { job: 'APP-1' },
    { ask: async (q) => ({ text: answer(q.task), costUsd: 0 }) });
  const rows = () => load(file).approvals?.filter((r) => r.kind === 'held')
    ?? [];
  return { dir, file, state, ctx, rows };
}

const shot = (w) => [{ screen: 'home', width: 390, theme: 'light',
  lang: 'en', name: 'home', file: path.join(w.dir, 'home.jpg') }];

const screens = (w) => () => approved(w.ctx(), shot(w), async () => {
  w.state.makes += 1;
  return shot(w);
});

function directions(w) {
  const shots = { light: Buffer.from('a'), dark: Buffer.from('b') };
  const work = Object.fromEntries(['a', 'b', 'c'].map((id) => [id,
    { html: `<p>${id}</p>`, shots, faults: [] }]));
  const briefs = ['a', 'b', 'c'].map((id) => ({ id, name: id, idea: id }));
  return () => judged(w.ctx(), briefs, work, async () => {
    w.state.makes += 1;
    const again = { light: Buffer.from(`a${w.state.makes}`), dark: shots.dark };
    return { html: `<p>a ${w.state.makes}</p>`, shots: again, faults: [] };
  });
}

for (const [name, flow, matter] of [['screens', screens, /screens-shell\//],
  ['directions', directions, /direction-a\//]]) {
  test(`${name}: held and nothing closed; the late yes finishes it`,
    async () => {
      const w = world();
      const run = flow(w);
      await assert.rejects(run(), { name: 'TalkHeld' });
      assert.equal(w.rows().length, 1);
      assert.match(w.rows()[0].matter, matter);
      const made = w.state.makes;
      await assert.rejects(run(), { name: 'TalkHeld' });
      assert.equal(w.state.makes, made, 'a held rerun makes nothing');
      w.state.yes = true;
      releaseHeld(w.dir, 'Look again.', 'person', w.rows()[0].matter);
      await run();
      assert.equal(w.state.makes, made, 'no new make after the late yes');
      assert.equal(w.rows().length, 0, 'the row is gone');
    });
}

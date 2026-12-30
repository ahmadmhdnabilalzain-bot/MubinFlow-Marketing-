// LEDGER 4k: two paid takes, over passes and restarts. Past them one more
// take is bought only for one release a person has written.
import { wordsOf } from './lib/refused-testkit.mjs';
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const { shootJudged, takeFiles } = await import('./lib/people-shoot.mjs');
const { peopleTalks } = await import('./lib/people-talk.mjs');
const { makeGenFilm } = await import('./lib/social-genfilm.mjs');
const { fakePorts, SPOKEN } = await import('./lib/genfilm-fakes.mjs');

const ORDER = 'Turn the face to the window.';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'two-'));
const read = (dir, f) => JSON.parse(fs.readFileSync(
  path.join(dir, 'people', f), 'utf8'));
const heldRows = (dir) => openRows(path.join(dir, 'order.json'));
const talks = (dir) => peopleTalks({ job: 'J1', dir, ask: async (q) => ({
  text: q.task.includes('"stands"') ? ruled(ORDER, false)
    : had('I have it.') }) });
/** A person writes one row for the talk the work was held on. */
function release(dir, take) {
  const file = path.join(dir, 'people', 'releases.json');
  const rows = fs.existsSync(file) ? read(dir, 'releases.json') : [];
  rows.push({ talk: heldRows(dir).at(-1).matter, by: 'A. Person',
    on: '2026-12-25', ...(take && { take }) });
  fs.writeFileSync(file, JSON.stringify(rows));
}

function shooting() {
  const dir = tmp();
  const talk = talks(dir);
  const made = [];
  const take = (how, words) => {
    made.push([how, words]);
    return { bytes: Buffer.from(`${made.length}`), prompt: 'p' };
  };
  const go = () => shootJudged({ files: takeFiles(dir, 'one'),
    gate: () => talk.gate('k'), spent: () => talk.spent({ key: 'k' }),
    held: (why) => talk.told({ key: 'k', why }),
    first: (words) => take('first', words),
    change: (_t, words) => take('change', words),
    fresh: () => take('fresh'), faceless: () => take('faceless'),
    judge: async (bytes) => ({ believed: false, change: `tell ${bytes}`,
      words: `Verdict ${bytes}.` }),
    heard: (got) => talk.heard({ key: 'k', ...got }) });
  return { dir, made, go };
}
const how = (w) => w.made.map((m) => m[0]);

test('4k: a face shot buys two takes over five restarts and tells the '
  + 'Account Manager once', async () => {
  const w = shooting();
  for (let n = 0; n < 5; n += 1) await assert.rejects(w.go(), /releases/);
  assert.deepEqual(how(w), ['first', 'change']);
  const rows = heldRows(w.dir);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].to, 'account-manager');
  assert.match(rows[0].why, /tell 2/);
});

test('4k: one release buys exactly one more take, of the kind its row '
  + 'names, with the ruling\'s words', async () => {
  const w = shooting();
  await assert.rejects(w.go());
  release(w.dir);
  for (let n = 0; n < 3; n += 1) await assert.rejects(w.go());
  assert.deepEqual(how(w), ['first', 'change', 'change']);
  assert.equal(wordsOf(w.made[2][1]), ORDER);
  release(w.dir, 'fresh');
  for (let n = 0; n < 3; n += 1) await assert.rejects(w.go());
  assert.deepEqual(how(w), ['first', 'change', 'change', 'change']);
});

test('4k: a release that names faceless buys the picture without faces',
  async () => {
    const w = shooting();
    await assert.rejects(w.go());
    release(w.dir, 'faceless');
    await assert.rejects(w.go());
    assert.deepEqual(how(w), ['first', 'change', 'faceless']);
  });

const FILM = { ...SPOKEN, shots: [{ scene: 'a baker lifts a tray',
  seconds: 3 }], title: undefined, prepared: { beatSheet: { kind: 'social',
  acts: [{ act: 1, shots: ['s1'] }] } } };

function filming() {
  const dir = tmp();
  const bought = [];
  const asked = [];
  const talk = talks(dir);
  let serial = 0;
  // a held film is thrown: the run ends, and the next one starts over
  const go = () => makeGenFilm({ w: { film: FILM }, plate: Buffer.from('p'),
    id: 'p1', dir, d: { ...fakePorts([]), talk,
      shot: async (a) => { bought.push(a);
        return { costUsd: 0.2, bytes: Buffer.from(`mp4 ${serial += 1}`) }; },
      direct: async (a) => { asked.push(a);
        return { scene: `a baker at the oven, ${asked.length}` }; },
      looksReal: async () => ({ believed: false, change: 'waxy skin',
        words: 'The skin is waxy.' }) } })
    .catch((e) => { if (!e.held) throw e; });
  return { dir, bought, asked, go };
}

test('4k: a film shot buys two takes over five restarts; one release buys '
  + 'one more, made under the ruling', async () => {
  const w = filming();
  for (let n = 0; n < 5; n += 1) await w.go();
  assert.equal(w.bought.length, 2);
  assert.equal(w.asked.length, 0);
  assert.equal(heldRows(w.dir).length, 1);
  release(w.dir);
  for (let n = 0; n < 4; n += 1) await w.go();
  assert.equal(w.bought.length, 3);
  assert.equal(w.asked.length, 1);
  assert.ok(w.asked[0].faults.some((f) => f.includes(ORDER)));
  // the judge refused that take too: the ruling is still due
  assert.equal(read(w.dir, 'talks.json')[0].acted, undefined);
  assert.equal(read(w.dir, 'ruled.json').length, 1);
});

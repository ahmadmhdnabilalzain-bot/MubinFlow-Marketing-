// A held row is its talk's: two talks of one seat on one matter keep two
// rows; one talk filed by the door and by its step keeps one, with all the
// step's release data, and the door closes it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileHeld } from './lib/held-file.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { heldRow } from './lib/held-row.mjs';
import { rowClosed, talkRow } from './lib/talk-row.mjs';
import { atHome, fromList } from './lib/talk-home.mjs';

const talkOf = (id) => ({ id, channel: 'direction', turns: [],
  to: 'copywriter', asker: 'creative-director', state: 'open' });

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'row-id-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"jobNumber":"J-1"}');
  const door = (talk, key) => {
    const talks = atHome([talk], { file, job: 'J-1',
      ...(key && { key: () => key }) });
    fromList(talks, talk);
    talkRow(talk);
    return talk;
  };
  const step = (talk, more) => fileHeld(file, heldRow({ order: 'J-1',
    matter: talk, seat: 'copywriter', why: 'the take is owed', ...more,
    at: '2026-01-01T00:00:00.000Z' }));
  const rows = () => JSON.parse(fs.readFileSync(file, 'utf8')).approvals
    ?? [];
  return { door, step, rows, file };
}

test('two talks of one seat on one matter keep two rows', () => {
  const w = world();
  w.door(talkOf('J-1/a'), 'piece');
  w.door(talkOf('J-1/b'), 'piece');
  assert.deepEqual(w.rows().map((r) => r.talk), ['J-1/a', 'J-1/b']);
});

for (const first of ['door', 'step']) {
  test(`one talk filed by both, the ${first} first: one row, nothing lost`,
    () => {
      const w = world();
      const talk = talkOf('J-1/a');
      const filers = { door: () => w.door(talk),
        step: () => w.step('J-1/a', { talk: 'J-1/a', verdict: 'v.json',
          clock: true,
          seat: 'film-producer' }) };
      filers[first]();
      filers[first === 'door' ? 'step' : 'door']();
      filers.step();
      filers.door();
      const [row, ...more] = w.rows();
      assert.deepEqual(more, []);
      assert.match(row.why, /^Talk J-1\/a is held: .*The take is owed\.$/);
      assert.equal(row.why.match(/The take is owed/g).length, 1);
      assert.equal(row.verdict, 'v.json');
      assert.equal(row.clock, true);
      // the step's reason names the talk and is still the step's (ruled
      // 17:16): it stays with its release data until the step takes it
      rowClosed(talk);
      assert.deepEqual(w.rows().map((r) => [r.why, r.verdict]),
        [['The take is owed.', 'v.json']]);
    });
}

test('a road\'s own hold shares the row and outlives the talk', () => {
  const w = world();
  const talk = talkOf('J-1/a');
  w.door(talk);
  w.step('J-1/a', { seat: 'web-developer', why: 'no build is left' });
  const [row, ...more] = w.rows();
  assert.deepEqual(more, []);
  assert.deepEqual(row.reasons.map((r) => r.by), ['talk', 'web-developer']);
  assert.match(row.why, /^Talk J-1\/a is held: .* No build is left\.$/);
  rowClosed(talk);
  assert.deepEqual(w.rows().map((r) => [r.seat, r.why, r.talk]),
    [['web-developer', 'No build is left.', undefined]]);
});

test('each road seat keeps its reason, and its latest words', () => {
  const w = world();
  const talk = talkOf('J-1/a');
  w.door(talk);
  w.step('J-1/a', { seat: 'web-developer', why: '2 of 9 are held' });
  w.step('J-1/a', { seat: 'film-producer', why: 'no take is left' });
  w.step('J-1/a', { seat: 'web-developer', why: '5 of 9 are held' });
  const [row, ...more] = w.rows();
  assert.deepEqual(more, []);
  assert.match(row.why, /held: .*5 of 9 are held\. No take is left\.$/);
  assert.doesNotMatch(row.why, /2 of 9/);
});

test('a road\'s row alone follows its latest words', () => {
  const w = world();
  w.step('J-1/a', { why: '2 of 9 are held' });
  w.step('J-1/a', { why: '5 of 9 are held' });
  assert.deepEqual(w.rows().map((r) => r.why), ['5 of 9 are held.']);
});

test('a person\'s answer to a shared row leaves the road\'s hold', async () => {
  const w = world();
  w.door(talkOf('J-1/a'));
  w.step('J-1/a', { seat: 'web-developer', why: 'no build is left' });
  await releaseRow(w.file, 'J-1', { matter: 'J-1/a', words: 'go', by: 'p' });
  assert.deepEqual(w.rows().map((r) => r.why), ['No build is left.']);
});

test('two roads\' reasons on one talk\'s matter both stand', () => {
  const w = world();
  w.step('J-1/a', { talk: 'J-1/a', seat: 'web-developer', why: 'one' });
  w.step('J-1/a', { talk: 'J-1/a', seat: 'film-producer', why: 'two' });
  const [row, ...more] = w.rows();
  assert.deepEqual(more, []);
  assert.equal(row.why, 'One. Two.');
});

test('a changed step reason keeps the road\'s and the talk\'s', () => {
  const w = world();
  const talk = talkOf('J-1/a');
  const say = (reason) => {
    const talks = atHome([talk], { file: w.file, job: 'J-1', reason });
    fromList(talks, talk);
    talkRow(talk);
  };
  say('first');
  w.step('J-1/a', { seat: 'web-developer', why: 'no build is left' });
  say('second');
  const [row, ...more] = w.rows();
  assert.deepEqual(more, []);
  assert.equal(row.talk, 'J-1/a');
  assert.match(row.why, /^Talk J-1\/a is held: .*second\. No build is left\.$/);
  w.step('J-1/a', { seat: 'web-developer', why: 'no build is left' });
  assert.equal(w.rows().length, 1);
});

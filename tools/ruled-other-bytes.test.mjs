// Where the new work replaces the ruled file: other bytes are the new work
// and go to the same judge with the ruling; the same file waits; an empty,
// cut or missing one is held on the row, which names it.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { alreadyConfirmed, mediaTalk } from './lib/media-talk.mjs';

const END = Buffer.from('49454e44ae426082', 'hex');
const png = (words) => Buffer.concat([Buffer.from(words), END]);

/** A media review ruled to be redone; the judge says no to every take. */
async function world(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'other-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const media = path.join(dir, 'a.png');
  fs.writeFileSync(media, png('take one'));
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, '{"jobNumber":"J1"}');
  const a = { out: path.join(dir, 'r.md'), job: 'J1', step: 's', order,
    role: 'creative-director', maker: 'film-editor', piece: 'p1',
    media: [media] };
  const looked = [];
  const w = { media, a, looked };
  const say = async (_agent, { task }) => {
    if (task.startsWith('Rule on')) return ruled('Show the shop.', false);
    if (!task.includes('"settled"')) return had('I have it.');
    looked.push(task);
    w.during?.();
    return JSON.stringify({ settled: w.yes === true, words: 'Seen.' });
  };
  const run = () => mediaTalk({ a, returned: true, say,
    text: 'Judged.\nVerdict: returned' });
  let got;
  for (let i = 0; i < 6 && !got?.talk.ruler; i += 1) got = await run();
  const rows = () => JSON.parse(fs.readFileSync(order)).approvals ?? [];
  return Object.assign(w, { run, rows, seen: looked.length });
}

test('the same file is no act: the talk waits', async (t) => {
  const w = await world(t);
  const got = await w.run();
  assert.equal(got.talk.acted, undefined);
  assert.equal(w.looked.length, w.seen);
});

test('other bytes go to the same judge with the ruling', async (t) => {
  const w = await world(t);
  fs.writeFileSync(w.media, png('a second take, longer'));
  const got = await w.run();
  assert.equal(w.looked.length, w.seen + 1);
  assert.match(w.looked.at(-1), /Show the shop\./);
  assert.equal(got.talk.acted, undefined, 'passed by itself');
});

for (const [how, spoil] of [
  ['is empty', (f) => fs.writeFileSync(f, '')],
  ['is cut short', (f) => fs.writeFileSync(f, 'take')],
  ['is missing', (f) => fs.rmSync(f)],
]) {
  test(`a file that ${how} is held on the row`, async (t) => {
    const w = await world(t);
    spoil(w.media);
    const got = await w.run();
    assert.equal(got.talk.acted, undefined);
    assert.equal(w.looked.length, w.seen);
    assert.equal(w.rows().length, 1, JSON.stringify(w.rows()));
    assert.match(w.rows()[0].why, new RegExp(`a\\.png ${how}`));
  });
}

test('the row says the fault as it is now', async (t) => {
  const w = await world(t);
  fs.writeFileSync(w.media, '');
  await w.run();
  assert.match(w.rows()[0].why, /a\.png is empty/);
  fs.rmSync(w.media);
  await w.run();
  assert.equal(w.rows().length, 1);
  assert.match(w.rows()[0].why, /a\.png is missing/);
  assert.doesNotMatch(w.rows()[0].why, /is empty/);
});

test('run again once confirmed, no judge is asked', async (t) => {
  const w = await world(t);
  w.yes = true;
  fs.writeFileSync(w.media, png('a second take, longer'));
  const got = await w.run();
  assert.ok(got.talk.acted);
  fs.writeFileSync(w.a.out, `Verdict: returned\n${got.line}`);
  assert.equal(alreadyConfirmed(w.a), got.talk.id);
  fs.writeFileSync(w.media, png('a third take'));
  assert.equal(alreadyConfirmed(w.a), '', 'another take is judged');
});

test('a take rewritten while the asker reads: not acted, judged anew',
  async (t) => {
    const w = await world(t);
    w.yes = true;
    const shown = png('a second take, longer');
    fs.writeFileSync(w.media, shown);
    w.during = () => fs.writeFileSync(w.media, png('bytes nobody saw'));
    const got = await w.run();
    assert.equal(got.talk.acted, undefined, 'passed unseen bytes');
    fs.writeFileSync(w.a.out, `Verdict: returned\n${got.line}`);
    assert.equal(alreadyConfirmed(w.a), '');
    w.during = undefined;
    const next = await w.run();
    assert.ok(next.talk.acted);
    fs.writeFileSync(w.a.out, `Verdict: returned\n${next.line}`);
    assert.equal(alreadyConfirmed(w.a), next.talk.id);
    fs.writeFileSync(w.media, shown);
    assert.equal(alreadyConfirmed(w.a), '', 'names bytes it did not pass');
  });

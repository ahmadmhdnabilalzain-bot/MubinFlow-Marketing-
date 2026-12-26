// Every talk that ends held tells someone: exactly one row, naming the
// talk, gone once it closes (the lead on LEDGER 5dp).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { fileTalks, received } from './lib/talk-seat.mjs';
import { cleared } from './lib/talk-maker.mjs';
import { LATER, settle, talksAt } from './lib/talks.mjs';

const { channels } = JSON.parse(fs.readFileSync(new URL(
  '../org/talk-channels.json', import.meta.url), 'utf8'));
// the live client chat stays out; the app's channels are TypeScript
const TOOLS = channels.filter((c) => c.road === 'tools'
  && c.id !== 'chat-reply').map((c) => c.id);

function job(order = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-row-'));
  if (order) {
    fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"J-7"}');
  }
  return dir;
}

const rows = (dir) => {
  const held = path.join(dir, 'held.json');
  if (fs.existsSync(held)) return JSON.parse(fs.readFileSync(held, 'utf8'));
  return JSON.parse(fs.readFileSync(path.join(dir, 'order.json'), 'utf8'))
    .approvals ?? [];
};

const spec = (channel, save, read) => ({ id: `${channel}/1`, channel,
  opener: 'copywriter', answerer: 'creative-director', about: 'Is it usable?',
  event: 'answerer', answer: 'Here it is.', material: () => 'Here it is.',
  again: async () => LATER, save, read });

for (const channel of TOOLS) {
  test(`${channel}: a withheld yes leaves one row, a late yes none`,
    async () => {
      const dir = job();
      const { talks, save } = talksAt(path.join(dir, 'docs', 'talks.json'));
      const hold = async () => cleared(await settle(talks,
        spec(channel, save, async () => LATER)));
      await assert.rejects(hold(), /confirmed/);
      await assert.rejects(hold(), /confirmed/);
      const [row, ...more] = rows(dir);
      assert.deepEqual(more, []);
      assert.equal(row.matter, `${channel}/1`);
      assert.equal(row.order, 'J-7');
      assert.equal(row.seat, 'creative-director');
      assert.ok(row.why.includes(`${channel}/1`), row.why);
      cleared(await settle(talks, spec(channel, save,
        async () => ({ settled: true, words: 'I can use it.' }))));
      assert.deepEqual(rows(dir), []);
    });
}

const silent = (dir, more) => {
  const kept = fileTalks(path.join(dir, 'docs', 'study-talks.json'));
  return received(kept.talks, { prefix: 'J-7/direction',
    channel: 'direction', maker: 'copywriter', director: 'creative-director',
    material: () => 'The direction.', say: async () => '',
    redo: async () => {}, save: kept.save, ...more });
};

test('a talk held by silence: its row, though the caller handles it',
  async () => {
    const dir = job();
    await silent(dir, { handlesHeld: 'the caller says so itself' });
    assert.equal(rows(dir).length, 1);
    const other = job();
    await assert.rejects(silent(other), /confirmed/);
    assert.equal(rows(other).length, 1);
  });

/** A folder with no order under a jobs root. */
function folder(under, name) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'jobs-'));
  const dir = path.join(root, under, name);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

test('an internal job folder with no order keeps the row under its number',
  async () => {
    const dir = folder('internal', 'INT-j1');
    await assert.rejects(silent(dir), /confirmed/);
    assert.equal(rows(dir)[0].order, 'INT-j1');
    assert.ok(!fs.existsSync(path.join(dir, 'order.json')));
  });

test('any other folder with no order: job unknown, held by the folder',
  async () => {
    const dir = folder('clients', 'bakery-J007');
    await assert.rejects(silent(dir), /confirmed/);
    assert.equal(rows(dir)[0].order, 'job unknown');
    const order = path.join(dir, 'order.json');
    assert.equal(openRows(order, 'C-0001-J001').length, 1);
    const other = folder('clients', 'other');
    assert.equal(openRows(path.join(other, 'order.json'), 'job unknown')
      .length, 0);
  });

test('a talk filed nowhere is refused aloud, never silently', async () => {
  process.env.MF_JOBS_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'team-'));
  const talks = [];
  const held = await settle(talks, spec('direction', async () => {},
    async () => LATER));
  assert.throws(() => cleared(held), /tells nobody/);
});

// a road may end a held talk with an exit code, `return null` or a printed
// line: the row is filed as the talk ends, whatever the road does next
for (const channel of TOOLS) {
  test(`${channel}: ruled and not met, the road throwing nothing: a row`,
    async () => {
      const dir = job();
      const { talks, save } = talksAt(path.join(dir, 'docs', 'talks.json'));
      const got = await settle(talks, { ...spec(channel, save,
        async () => ({ settled: false, words: 'Name the room.' })),
      spent: true, rule: async () => ({ stands: false, words: 'Name it.' }),
      have: async () => ({ confirmed: true, words: 'I will.' }),
      act: async () => LATER });
      assert.equal(got.stands, false);
      assert.equal(rows(dir).length, 1);
    });
}

test('a closed talk takes off its own row only, not a road\'s', async () => {
  const dir = job();
  const theirs = { kind: 'held', order: 'J-7', matter: 'direction/1',
    seat: 'web-developer', to: 'account-manager',
    why: 'Direction/1 is held: no page met the ruling.',
    at: '2026-01-01T00:00:00.000Z' };
  fs.writeFileSync(path.join(dir, 'order.json'),
    JSON.stringify({ jobNumber: 'J-7', approvals: [theirs] }));
  const { talks, save } = talksAt(path.join(dir, 'docs', 'talks.json'));
  const done = await settle(talks, spec('direction', save,
    async () => ({ settled: true, words: 'I can use it.' })));
  assert.equal(done.state, 'confirmed');
  assert.equal(rows(dir).length, 1);
});

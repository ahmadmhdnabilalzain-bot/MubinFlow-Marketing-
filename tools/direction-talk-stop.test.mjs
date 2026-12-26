// A ruled "no" on a direction is met only by a new one the maker passes;
// a stopped one files its row, a release reaches it and a second run
// makes nothing again.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import 'tsx';
import { had, ruled } from './lib/had-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { fileTalks, received } from './lib/talk-seat.mjs';

const verdict = (settled) => JSON.stringify({ settled,
  words: settled ? 'Yes, I can work from it.' : 'No, too vague.' });

function world(checks) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dir-stop-'));
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, '{"jobNumber":"INT-d","approvals":[]}');
  const w = { order, made: 0, check: checks };
  const say = async (_who, step) => {
    if (step === 'rule') return ruled('Name the hour.', false);
    if (step === 'have') return had('I have it.');
    if (step === 'confirm') return w.check();
    return verdict(false);
  };
  w.file = path.join(dir, 'talks.json');
  w.run = () => {
    const { talks, save } = fileTalks(w.file);
    return received(talks, { prefix: 'direction/campaign',
      channel: 'direction', maker: 'copywriter',
      director: 'creative-director', say, save,
      material: () => `direction ${w.made}`,
      redo: async () => { w.made += 1; } });
  };
  w.talk = () => fileTalks(w.file).talks[0];
  w.rows = () => {
    const marked = sweepHeld(order, 'INT-d');
    return marked(openRows(order, 'INT-d'));
  };
  return w;
}

test('a new direction the maker refuses is not acted: held, one row, and '
  + 'a second run makes nothing', async () => {
  const w = world(() => verdict(false));
  await assert.rejects(w.run(), { name: 'TalkHeld' });
  assert.equal(w.talk().acted, undefined);
  assert.equal(w.rows().length, 1);
  const made = w.made;
  await assert.rejects(w.run(), { name: 'TalkHeld' });
  assert.equal(w.made, made);
});

test('a release reaches it and the maker\'s yes ends it', async () => {
  const w = world(() => verdict(false));
  await assert.rejects(w.run(), { name: 'TalkHeld' });
  const [row] = w.rows();
  await releaseRow(w.order, 'INT-d', { matter: row.matter,
    words: 'Give the hour.', by: 'account-manager' });
  w.check = () => verdict(true);
  await w.run();
  assert.ok(w.talk().acted);
  assert.deepEqual(w.rows(), []);
});

test('the maker silent on the ruled work: held, row on the clock',
  async () => {
    const w = world(() => '');
    await assert.rejects(w.run(), { name: 'TalkHeld' });
    assert.equal(w.rows().length, 1);
  });

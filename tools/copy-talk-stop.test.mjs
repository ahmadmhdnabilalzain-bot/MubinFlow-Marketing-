// A ruled "no" on copy is met only by new pages the director passes in
// their own words; a stopped one files its row, comes back on the clock
// and a release reaches it; a second run makes nothing again.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import 'tsx';
import { reviewPages } from './lib/copy-review.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';
import { openRows } from './lib/held-rows.mjs';

const page = (english) => ({ name: 'Home', en: { english, heading: 'H' } });
const NOT = '## Home\n1: not, the heading still claims it';
const YES = '## Home\n1: mended';

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'copy-stop-'));
  fs.mkdirSync(path.join(dir, 'docs'));
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, '{"jobNumber":"INT-c","approvals":[]}');
  const kept = path.join(dir, 'docs', 'website-copy-pages-review.json');
  const w = { order, made: 0, said: NOT, quiet: false };
  const io = {
    save: (r, pages) => fs.writeFileSync(kept,
      JSON.stringify({ ...r, pages })),
    ask: async () => '## Home\nSCORE: 60/100\n1. No proof.',
    rewrite: async () => page(`version ${w.made += 1}`),
    confirm: async () => (w.quiet ? '' : w.said),
    rule: async () => ruled('Say only what the facts hold.', false),
    have: async () => had('I have the ruling.') };
  io.home = { rows: order, job: 'INT-c' };
  w.io = io;
  w.talk = () => JSON.parse(fs.readFileSync(kept, 'utf8')).talks[0];
  w.run = () => {
    const before = fs.existsSync(kept)
      ? JSON.parse(fs.readFileSync(kept, 'utf8')) : {};
    return reviewPages(before.pages ?? [page('version 0')], before, io);
  };
  w.rows = () => {
    const marked = sweepHeld(order, 'INT-c');
    return marked(openRows(order, 'INT-c'));
  };
  return w;
}

/** The director says the same words, so their next time is waited for
 * before the last try; `waiting` sees the rows meanwhile. */
async function toHold(c, w, waiting = () => {}) {
  c.mock.timers.enable({ apis: ['Date'],
    now: Date.parse('2026-12-07T09:00:00Z') });
  await w.run().catch(() => {});
  waiting(w.rows());
  c.mock.timers.tick(20 * 60000);
  await w.run().catch(() => {});
}

test('new pages the director does not pass leave the ruling unmet: held, '
  + 'one row, and a second run makes nothing', async (c) => {
  const w = world();
  await toHold(c, w, (rows) => {
    assert.deepEqual(rows.map((r) => r.clock), [true],
      'while a seat waits, the clock comes back');
  });
  const t = w.talk();
  assert.equal(t.stands, false);
  assert.equal(t.acted, undefined, 'a no is not acted on');
  assert.ok(t.turns.some((x) => x.kind === 'again' && x.refusal
    && x.by === 'creative-director' && /still claims/.test(x.text)));
  assert.equal(w.rows().length, 1);
  assert.equal(w.rows()[0].clock, undefined, 'a no is never woken');
  const made = w.made;
  await w.run().catch(() => {});
  assert.equal(w.made, made);
});

test('a release reaches it; the director\'s yes, in their words, ends it',
  async (c) => {
    const w = world();
    await toHold(c, w);
    const [row] = w.rows();
    await releaseRow(w.order, 'INT-c', { matter: row.matter,
      words: 'Cut the claim.', by: 'account-manager' });
    w.said = YES;
    await w.run();
    const t = w.talk();
    assert.equal(t.acted !== undefined, true);
    assert.ok(t.turns.some((x) => x.kind === 'confirm'
      && x.by === 'creative-director' && /mended/.test(x.text)));
    assert.deepEqual(w.rows(), []);
    const made = w.made;
    await w.run();
    assert.ok(made > 0);
  });

test('a release with a change is one new rewrite, told the words',
  async (c) => {
    const w = world();
    const asked = [];
    const rewrite = w.io.rewrite;
    w.io.rewrite = async (name, asks) => {
      asked.push(String(asks));
      return rewrite();
    };
    await toHold(c, w);
    const [row] = w.rows();
    const made = w.made;
    await releaseRow(w.order, 'INT-c', { matter: row.matter,
      words: 'Cut the claim.', by: 'account-manager' });
    w.said = YES;
    await w.run();
    await w.run();
    assert.equal(w.made, made + 1, 'one release, one rewrite');
    assert.match(asked.at(-1), /Cut the claim\./);
  });

test('a ruling starts the page\'s send-back count afresh', async () => {
  const w = world();
  const counted = [];
  const save = w.io.save;
  w.io.save = (record, pages) => {
    counted.push(record.rounds?.Home);
    return save(record, pages);
  };
  await w.run().catch(() => {});
  assert.ok(counted.includes(1), 'the page was sent back once');
  assert.equal(w.talk().stands, false);
  assert.equal(counted.at(-1), undefined);
});

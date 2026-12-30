// A held row is filed under the id the host asks by, never a folder's name
// (LEDGER 5ef): the folder and the job differ on each of these roads.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { heldMake, releasePiece } from './lib/social-held.mjs';
import { heldFile } from './lib/talk-say.mjs';
import { orderTalks } from './lib/talk-seat.mjs';
import { LATER, settle } from './lib/talks.mjs';

const JOB = 'INT-social-so-12';
const roads = {
  'wish talk': (dir) => heldFile(path.join(dir, 'talks', 'wish-1.json'), JOB),
  'order talks': (dir) => orderTalks(path.dirname(path.dirname(
    path.dirname(dir))), 'C-0001', 'so-12', JOB),
};

for (const [name, open] of Object.entries(roads)) {
  test(`${name}: one row under the host's job id, released by it`,
    async () => {
      const root = fs.mkdtempSync(path.join(os.tmpdir(), 'host-job-'));
      const dir = path.join(root, 'pieces', 'C-0001', 'so-12');
      fs.mkdirSync(dir, { recursive: true });
      const run = async () => {
        const kept = open(dir);
        await settle(kept.talks, { id: 'so-12/talk', channel: 'direction',
          opener: 'copywriter', answerer: 'creative-director',
          about: 'Usable?', event: 'answerer', answer: 'Here.',
          material: () => 'Here.', save: kept.save,
          read: async () => LATER, again: async () => LATER,
          // the manager rules; the silent side never says it has it
          spent: true, act: async () => LATER,
          rule: async () => ({ stands: false, words: 'Not that.' }),
          have: async () => ({ words: '' }) });
        return { ok: false, code: 'failed', message: 'held' };
      };
      const order = path.join(dir, 'order.json');
      for (let n = 0; n < 3; n += 1) await heldMake(dir, JOB, run);
      const rows = openRows(order, JOB);
      assert.equal(rows.length, 1, JSON.stringify(rows));
      await releasePiece(dir, JOB, { matter: rows[0].matter,
        words: 'The answer has come.', by: 'account-manager' });
      assert.deepEqual(openRows(order, JOB), []);
    });
}

test('an order with no job number: the road that knows the id names the row',
  async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'host-job-'));
    const dir = path.join(root, 'INT-p1');
    fs.mkdirSync(dir);
    const order = path.join(dir, 'order.json');
    fs.writeFileSync(order, '{"orderId":"p1"}');
    const run = async () => {
      const kept = heldFile(path.join(dir, 'talks', 'wish-1.json'));
      await settle(kept.talks, { id: 'p1/talk', channel: 'direction',
        opener: 'copywriter', answerer: 'creative-director',
        about: 'Usable?', event: 'answerer', answer: 'Here.',
        material: () => 'Here.', save: kept.save, spent: true,
        read: async () => LATER, again: async () => LATER,
        act: async () => LATER,
        rule: async () => ({ stands: false, words: 'Not that.' }),
        have: async () => ({ words: '' }) });
      return { ok: false, code: 'failed', message: 'held' };
    };
    for (let n = 0; n < 3; n += 1) await heldMake(dir, 'INT-p1', run);
    assert.equal(openRows(order, 'INT-p1').length, 1);
    assert.equal(openRows(order).length, 1);
  });

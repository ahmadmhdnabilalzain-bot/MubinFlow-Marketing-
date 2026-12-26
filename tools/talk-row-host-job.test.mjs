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

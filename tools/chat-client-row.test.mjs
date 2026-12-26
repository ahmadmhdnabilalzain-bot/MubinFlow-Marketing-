// A client may write before any order: a reply held then is told on the
// client's own record, clients/<C-0001>/held.json (LEDGER 5dp).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chatAsk } from './lib/gen-loop-chat.mjs';
import { config } from './lib/gen-loop-testkit.mjs';

const no = JSON.stringify({ confirmed: false, words: 'Still wrong.' });
const open = JSON.stringify({ settled: false, words: 'Still long.' });
const ruled = JSON.stringify({ stands: false, words: 'Not that reply.' });
const faults = JSON.stringify({ adjustments: [{ what: 'shorter',
  where: 'all', rule: 'support/bar' }],
  checked: [{ segment: 'support/bar', reason: 'read' }] });

test('a chat with no job: the held reply has a row on the client', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-client-'));
  let drafts = 0;
  const ask = async (a) => {
    const sys = a.system ?? '';
    const asked = `${sys}\n${a.task}`;
    const text = () => {
      if (sys.startsWith('Review this')) return faults;
      if (asked.includes('"stands"')) return ruled;
      if (asked.includes('"settled"')) return open;
      if (asked.includes('"confirmed"')) return no;
      drafts += 1;
      return `answer ${drafts}`;
    };
    return { text: text(), model: a.model };
  };
  const run = chatAsk(ask, { ask, services: ['support'],
    config: config(false), usage: { client: 'C-0001', root } });
  await assert.rejects(run({ task: 'what do you sell?' }), /confirm|held/);
  const dir = path.join(root, 'clients', 'C-0001');
  const rows = JSON.parse(fs.readFileSync(path.join(dir, 'held.json'), 'utf8'));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].order, 'C-0001');
  assert.equal(rows[0].to, 'account-manager');
  assert.match(rows[0].why, /is held: /);
});

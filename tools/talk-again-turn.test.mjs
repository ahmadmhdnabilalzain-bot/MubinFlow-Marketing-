// The maker's answer in an open talk is asked under that talk and turn, so
// a run that dies after the call is given it back and does not pay again.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { talkTurn } from './lib/paid-held.mjs';
import { atHome } from './lib/talk-home.mjs';
import { LATER, settle } from './lib/talks.mjs';

test('the maker is asked under the talk and its turn', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'again-'));
  fs.writeFileSync(path.join(dir, 'order.json'), '{"approvals":[]}');
  const talks = [];
  atHome(talks, { file: path.join(dir, 'order.json'), job: 'C-0001-J001' });
  let under;
  await settle(talks, { id: 'sheet:1', channel: 'document-sheet',
    opener: 'account-manager', answerer: 'client-onboarding', about: 'x',
    read: async () => LATER,
    again: async () => {
      under = talkTurn();
      return LATER;
    } });
  assert.match(String(under), /^sheet:1@\d+$/);
});

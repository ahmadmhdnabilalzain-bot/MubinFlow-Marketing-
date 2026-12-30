// Every place a chat can file its talks, from the one function that makes
// the folder: a client's chats with no order are the ones the clock walks.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { chatFolder, clientFolders, intakeJob }
  from './lib/chat-folder.mjs';

const root = '/jobs';
const walked = clientFolders(root, 'cafe', 'C-0001');

test('a client\'s chats with no order are walked by the clock', () => {
  assert.equal(walked.length, 3);
  for (const ctx of [{ root, client: 'cafe' }, { root, client: 'C-0001' },
    { root, job: intakeJob('cafe') }]) {
    assert.ok(walked.includes(chatFolder(ctx)), JSON.stringify(ctx));
  }
});

test('the rest belong to an order or a named folder, which is swept', () => {
  assert.equal(chatFolder({ dir: '/orders/o1' }), '/orders/o1');
  assert.equal(chatFolder({ root, job: 'INT-other' }),
    path.join(root, 'internal', 'INT-other'));
  assert.equal(chatFolder({ root }), null);
  assert.equal(chatFolder({ job: 'INT-other', client: 'cafe' }), null);
});

test('two clients never share an intake folder; a name is refused', () => {
  const ids = ['ab', 'ab-', 'a-b', 'a--b', 'chat'];
  assert.equal(new Set(ids.map((id) => chatFolder({ root,
    job: intakeJob(id) }))).size, ids.length);
  for (const name of ['محمد للتجارة', 'مخبز الحي', 'Ab', '', undefined]) {
    assert.throws(() => intakeJob(name), /not a client id/, `${name}`);
  }
});

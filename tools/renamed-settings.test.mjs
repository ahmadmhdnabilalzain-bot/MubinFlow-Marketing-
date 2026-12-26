// An old setting name with no new one is said at start, never silent.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { renamedSettingNotes } from './lib/renamed-settings.mjs';

test('an old name without the new one is said, with the new name', () => {
  const said = renamedSettingNotes({ MARKETING_CHAT_MODEL: 'x',
    MARKETING_SOCIAL_MODEL: 'y' });
  assert.equal(said.length, 2);
  assert.match(said[0], /chats are OFF\. Set MARKETING_CHAT=on/);
  assert.match(said[1], /social content order is OFF\. Set MARKETING_SOCIAL=/);
});

test('nothing is said once the new name is set, or with neither', () => {
  assert.deepEqual(renamedSettingNotes({ MARKETING_CHAT_MODEL: 'x',
    MARKETING_CHAT: 'on' }), []);
  assert.deepEqual(renamedSettingNotes({}), []);
});

test('both starts say it: the web app and the host', () => {
  for (const f of ['apps/web/src/instrumentation.ts',
    'packages/host-prod/src/cli.ts']) {
    assert.match(fs.readFileSync(f, 'utf8'),
      /renamedSettingNotes\(process\.env\)/, f);
  }
});

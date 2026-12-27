// The list of kinds that ask a broken call on the clock holds no kind that
// no longer needs it: run again at once, each listed one is still held.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ASKED_ON_CLOCK } from './lib/talk-exceptions.mjs';
import { planted } from './lib/talk-rows.mjs';
import { yesFault } from './lib/talk-unhad-verdict.mjs';

process.env.TALK_NOWAIT = '1';

test('every listed kind stays held when run again before its time',
  async () => {
    const needless = [];
    for (const id of Object.keys(ASKED_ON_CLOCK)) {
      const why = yesFault(await planted(id, 'stop1'), 'stop1');
      if (!/^still held/.test(why)) needless.push(`${id}: ${why || 'ok'}`);
    }
    assert.deepEqual(needless, []);
  });

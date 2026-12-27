// A run that died while asking, in a worker that goes on running, is not
// waited for: its process is alive, but nothing in it asks any more.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mock, test } from 'node:test';
import './lib/ts-load.mjs';
import { askRead } from './lib/unread-ask.mjs';

const ask = () => askRead({ root: ROOT, order: 'J1', matter: 'm/p1',
  seat: 'creative-director', ask: async () => 'yes',
  read: (a) => ({ kind: 'passed', words: a }) });
let ROOT;

for (const at of [1, 2]) {
  test(`a death at write ${at} of the asking holds no later run`,
    { timeout: 20_000 }, async () => {
      ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'ask-dead-'));
      const real = fs.renameSync;
      let n = 0;
      // the write lands or is lost, and the run is gone either way
      const gone = mock.method(fs, 'renameSync', (a, b) => {
        if (!String(b).endsWith('unread.json')) return real(a, b);
        n += 1;
        if (n === at && at === 1) real(a, b);
        if (n >= at) throw new Error('DIED');
        return real(a, b);
      });
      await assert.rejects(ask(), /DIED/);
      gone.mock.restore();
      assert.equal((await ask()).words, 'yes');
    });
}

// A talk on the signature that is still open is taken up before anything is
// bought: the late yes costs one call, not a second reading of the pages and
// a second signature. USD 0.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { site } from './lib/contact-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const NO = { sign: false, why: 'a page was missed' };

for (const how of ['released', 'woken by the clock']) {
  test(`a silent word on the signature, ${how}: the word first`,
    async (t) => {
      t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
      let muted = true;
      let signs = 0;
      const w = site({ said: { 'contact-sign': () => ((signs += 1) > 1
        ? { sign: true } : NO) } });
      w.said['contact-word'] = () => (muted ? '' : undefined);
      await w.run();
      assert.equal(w.rows().length, 1);
      muted = false;
      // nothing kept from the first run: only the talk on file remains
      fs.rmSync(path.join(w.dir, 'contact-kept'),
        { recursive: true, force: true });
      if (how === 'released') {
        await releaseRow(w.file, 'J-1', { matter: w.rows()[0].matter,
          by: 'account-manager', words: 'Ask again.' });
      } else t.mock.timers.tick(11 * 60_000);
      const before = w.calls.length;
      await w.run();
      const bought = w.calls.slice(before);
      const steps = bought.map((c) => c.step).join();
      // the first reading is on the talk: only a re-reading the talk asks
      assert.ok(!bought.some((c) => c.step === 'contact-check'
        && !c.task.includes('did not sign your last audit')),
      `the pages were read afresh: ${steps}`);
      assert.ok(bought.findIndex((c) => c.step === 'contact-word')
        < bought.findIndex((c) => c.step === 'contact-sign'), steps);
    });
}

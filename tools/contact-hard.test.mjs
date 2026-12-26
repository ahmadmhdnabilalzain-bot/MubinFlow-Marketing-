// A hard finding the manager lets stand is not lifted: one row names the
// finding, the manager's words and why it stays, until the page is changed
// and passes. USD 0.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FAULT, site } from './lib/contact-testkit.mjs';

const WORDS = 'It may stay as it is.';

test('a hard finding ruled to stand keeps one row that says why',
  async () => {
    const w = site({ findings: [{ ...FAULT, kind: 'fact' }], said: {
      'contact-rule': { stands: true, words: WORDS } } });
    for (let n = 0; n < 6 && !w.talks().some((t) => t.stands === true
      && t.state === 'confirmed'); n += 1) {
      await w.run();
      w.next();
    }
    for (const n of [1, 2]) {
      await w.run();
      assert.equal(w.rows().length, 1, `run ${n}`);
      for (const part of ['Vague call', WORDS, 'hard rule']) {
        assert.ok(w.rows()[0].why.includes(part), `row lacks ${part}`);
      }
    }
    w.said['contact-check'] = { summary: 'Read.', findings: [], leads: [] };
    w.said['contact-confirm'] = { settled: true, words: 'It does.' };
    w.page('Call us');
    w.next();
    assert.deepEqual(await w.run(), { ok: true });
    assert.equal(w.rows().length, 0);
  });

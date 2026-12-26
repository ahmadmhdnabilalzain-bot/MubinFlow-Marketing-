// A talk that is open, held or owed comes before every road out of the
// contact check: nothing passes over it. USD 0.
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { contactDue } from './lib/contact-check.mjs';
import { stateOf } from './lib/website-state.mjs';
import { read, site } from './lib/contact-testkit.mjs';

const NOTHING = { summary: 'Read.', findings: [], leads: [] };
const approveStep = (w) => stateOf({ ...read(w.file), ownSite: true,
  signed: ['website-build'] }).step;
const passes = (w) => (read(w.file).contactChecks ?? [])
  .filter((c) => c.outcome === 'pass');

/** Three runs and one 30 hours on: each still owed, none a pass. */
async function stillOwed(t, w, what) {
  for (const n of [1, 2, 3, '+30 h']) {
    if (n === '+30 h') t.mock.timers.tick(30 * 3_600_000);
    const out = await w.run();
    assert.notEqual(out.ok, true, `${what}, run ${n}: passed`);
    assert.equal(contactDue(read(w.file)), true, `${what}, run ${n}: due`);
    assert.equal(w.rows().length, 1, `${what}, run ${n}: rows`);
    assert.notEqual(approveStep(w), 'approve', `${what}, run ${n}`);
  }
  assert.deepEqual(passes(w), [], `${what}: a pass is filed`);
}

const GONE = {
  'the audit finds nothing': () => {},
  'the page is renamed': (w) => fs.renameSync(
    path.join(w.dir, 'b', 'en', 'index.html'),
    path.join(w.dir, 'b', 'en', 'home.html')),
};
for (const [name, change] of Object.entries(GONE)) {
  test(`no pass over a ruling still owed: ${name}`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
    const w = site();
    await w.toRuling();
    w.said['contact-check'] = NOTHING;
    change(w);
    w.next();
    await stillOwed(t, w, name);
    // met: the asker says so of the pages as they now are
    w.said.ruled = { settled: true, words: 'It does.' };
    if (name === 'the audit finds nothing') w.page('Call us, as ruled');
    else {
      fs.writeFileSync(path.join(w.dir, 'b', 'en', 'home.html'),
        '<body><a href="tel:+97140000000">Call us, as ruled</a></body>');
    }
    w.next();
    assert.deepEqual(await w.run(), { ok: true });
    assert.equal(contactDue(read(w.file)), false);
    assert.equal(w.rows().length, 0);
  });
}

// A ruled repair of a whole site: the seats that plan and write it are
// given the refused build and its pictures; the reviewer no picture.
import './lib/own-site-live.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { standInOrder } from './lib/site-build-standin.mjs';
import { standInAsk } from './lib/site-build-fixture.mjs';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { guidelinesOf } from './lib/plan-guidelines.mjs';
import { openGate, config as premake } from './lib/pre-make.mjs';
import { buildMaker } from './lib/website-build-maker.mjs';

test('the planning seats of a ruled site repair get the refused pages and '
  + 'a picture', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-refused-'));
  try {
    const { file, order, deps } = standInOrder(dir);
    const calls = [];
    const answer = standInAsk();
    const seats = stepAsk(async (c) => answer({ unit: c.unit }));
    const make = buildMaker({ ...deps, live: true, loop: config(false),
      harden: false, qa: async () => [], premake: openGate(),
      ask: (c) => { calls.push(c); return seats(c); },
      refusedShots: async (url) => [{ name: 'shot.png',
        bytes: Buffer.from(`SHOT ${url}`) }] });
    const ctx = { step: 'website-build', order, file,
      jobNumber: 'INT-refused', guidelines: guidelinesOf(premake()) };
    const first = await make(ctx);
    assert.ok(first.records, first.message);
    const build = path.join(path.dirname(file), 'build');
    calls.length = 0;
    // the flow hands the folder kept of the build the ruling refused
    const refused = path.join(dir, 'refused');
    fs.cpSync(build, refused, { recursive: true });
    await make({ ...ctx, refused, differences: 'Cut the hero.' });
    const said = 'The ruling refused the site as it was built.';
    const planned = calls.filter((c) => c.task.includes(said));
    const pictured = (c) => (c.files ?? [])
      .some((f) => f.name.startsWith('refused-'));
    const draft = (unit) => calls.find((c) => c.step === 'draft'
      && c.unit === unit);
    assert.ok(draft('system').task.includes(said), 'the plan was not told');
    assert.ok(pictured(draft('system')), 'the plan saw no picture');
    assert.ok(pictured(draft('page-home')), 'the home page saw no picture');
    assert.ok(!calls.some((c) => c.step === 'review' && pictured(c)));
    assert.match(draft('page-home').task,
      /The page as it was built and refused:/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

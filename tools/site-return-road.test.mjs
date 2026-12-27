// The site-return channel by its real road: `make website-copy`, a
// reviewer's blocking point, the writer's answer, a ruling one side will
// not confirm, then a release. Stand-in seats, USD 0; a process per run.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seedOrder } from './live/web-assemble/seed.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const KIT = path.join(import.meta.dirname, 'lib',
  'site-return-road-testkit.mjs');

function seeded(stands) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'ret-road-'));
  const file = seedOrder(out, {
    docs: 'website-brief,measurement-plan,arabic-brand-sheet' });
  const jobs = path.join(out, 'jobs');
  return (have) => {
    const run = spawnSync(process.execPath,
      ['--import', 'tsx', KIT, file, jobs, have, stands],
      { encoding: 'utf8', timeout: 600_000 });
    const said = /^ROAD (.*)$/m.exec(run.stdout)?.[1];
    assert.ok(said, `${run.stdout}${run.stderr.slice(-900)}`);
    return { ...JSON.parse(said), file };
  };
}

const states = (r) => r.talks.map((t) => t.state);
const heldAt = {};

for (const stands of ['true', 'false']) {
  test(`held and released, the ruling stands ${stands}`, async () => {
    const make = seeded(stands);
    make('no');
    const first = make('no');
    assert.ok(first.refused, 'run 1 of the held talk is refused');
    assert.ok(first.steps.includes('talk-rule'), 'a manager ruled');
    assert.deepEqual(states(first), ['answered', 'answered']);
    const again = make('no');
    assert.ok(again.refused, 'the rerun is refused');
    assert.deepEqual(again.steps, [], 'nothing is asked or made again');
    assert.deepEqual(again.awaiting, []);
    heldAt[stands] = first;
    const { jobNumber } = JSON.parse(fs.readFileSync(first.file, 'utf8'));
    for (const { id } of first.talks) {
      await releaseRow(first.file, jobNumber,
        { matter: id, words: 'Look again.', by: 'account-manager' });
    }
    const after = make('yes');
    assert.deepEqual(states(after), ['confirmed', 'confirmed']);
    // a "stands" is confirmed by both, then its two seats are asked
    assert.ok(after.steps.every((s) => /^talk-(have|lift)-/.test(s)),
      `only the confirmations are asked: ${after.steps.join()}`);
    // kept: it goes to the client; against: the writer is asked next
    assert.equal(after.refused, stands === 'false');
  });
}

test('a held site-return talk files the row its release needs', () => {
  const held = heldAt.true;
  assert.ok(held, 'the road above ran');
  assert.deepEqual(held.held, held.talks.map((t) => t.id));
});

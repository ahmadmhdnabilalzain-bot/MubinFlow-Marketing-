// A social order opened from its order folder (LEDGER 4yu, count and mix
// as 4yy): named pieces, one at a time, for the goal the order says, with
// no publisher account. The waiting for each approval:
// packages/worker-service/tests/social-one-by-one.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { madeSocialOrder } from './lib/made-social.mjs';
import { folderArg, openFolderOrder, socialOf }
  from './lib/social-order-folder.mjs';
import { memoryRecords } from '../packages/worker-service/src/records.ts';

test('4yu: the order opens through the flow with its named pieces',
  async () => {
    const records = memoryRecords(), made = madeSocialOrder();
    await openFolderOrder(records, made.dir, ['en']);
    const f = await records.get('social-facts', made.key);
    assert.equal(f.oneByOne, true);
    // a client's order is paid first: only our own order says it is ours
    assert.equal(f.ownOrder, undefined);
    assert.equal(f.business, 'Nakhla');
    // goals and offer are the brief's, count and mix the package's
    const brief = JSON.parse(fs.readFileSync(
      `${made.dir}/docs/client-brief.json`, 'utf8')).body;
    assert.equal(f.brief.goals, brief.businessGoal.quote);
    assert.equal(f.brief.offer, brief.snapshot.business);
    assert.deepEqual(f.perPeriod,
      { static: 3, carousel: 3, motion: 3, cinematic: 3 });
    assert.equal(f.count, 12);
    assert.equal(f.briefConfirmed, true);
    assert.equal(await records.get('social-publisher', made.key),
      undefined);
  });

test('planted: no folder, no social set or no signed brief is refused',
  async () => {
    assert.throws(() => folderArg(undefined, 'run'),
      /run: name the order folder[\s\S]*no default/);
    const bare = madeSocialOrder(undefined, { wordmark: undefined });
    assert.throws(() => socialOf(bare.dir), /order\.json "social"/);
    const made = madeSocialOrder();
    const file = `${made.dir}/docs/client-brief.json`;
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    doc.envelope.status = 'draft';
    fs.writeFileSync(file, JSON.stringify(doc));
    await assert.rejects(openFolderOrder(memoryRecords(), made.dir),
      /not signed off/);
  });

test('the client\'s signed Arabic sheet and kept name go with the order',
  async () => {
    const made = madeSocialOrder(), records = memoryRecords();
    const file = `${made.dir}/docs/arabic-brand-sheet.json`;
    const sheet = (status) => fs.writeFileSync(file, JSON.stringify({
      envelope: { status }, body: { register: 'formal' } }));
    sheet('signed-off');
    await openFolderOrder(records, made.dir, ['en']);
    const brand = await records.get('social-brand', made.key);
    assert.deepEqual(brand.arabicSheet, { register: 'formal' });
    assert.equal(brand.keptName, 'Nakhla');
    sheet('draft');
    await openFolderOrder(records, made.dir, ['en']);
    assert.equal((await records.get('social-brand', made.key)).arabicSheet,
      undefined);
  });

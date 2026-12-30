// A job's held rows and Arabic talks live in the job's real folder, a
// client's or our own, the one its usage is filed in (usage.mjs jobDir):
// writer and reader alike. A client job with no folder is refused aloud.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { holdRuled, orderFileOf } from './lib/floor-hold.mjs';
import { openRows } from './lib/held-rows.mjs';
import { heldTalk } from './lib/held-testkit.mjs';
import { onGateShelf, talkShelf } from './lib/talk-shelf.mjs';

const HOMES = { 'C-0001-J001': 'clients/C-0001/jobs/C-0001-J001-cafe',
  'INT-x': 'internal/INT-x' };

function jobs() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'homes-'));
  process.env.MF_JOBS_ROOT = root;
  return root;
}

for (const [job, rel] of Object.entries(HOMES)) {
  test(`${job}: held in its own folder, found there, gone when closed`,
    async () => {
      const root = jobs();
      const home = path.join(root, rel);
      const order = path.join(home, 'order.json');
      fs.mkdirSync(home, { recursive: true });
      fs.writeFileSync(order, JSON.stringify({ jobNumber: job }));
      assert.equal(orderFileOf({ job }), order);
      const out = path.join(home, 'floor', 'logo.verdict.json');
      fs.mkdirSync(path.dirname(out));
      fs.writeFileSync(out, '{}');
      const a = { out, job, kind: 'logo', subject: 'the mark' };
      const judge = (talk) => {
        talkShelf(path.dirname(out)).put(talk);
        holdRuled(a, { id: talk.id });
      };
      // one talk from start to end: the shelf holds a second one back
      const floor = await heldTalk('floor:logo');
      judge(structuredClone(floor));
      const file = path.join(home, 'people', 'held.json');
      assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).length, 1);
      // read from a copy of the order kept elsewhere: by the job's number
      const away = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'o-')),
        'order.json');
      fs.writeFileSync(away, JSON.stringify({ jobNumber: job }));
      assert.equal(openRows(away, job).length, 1);
      judge({ ...structuredClone(floor), stands: true, lifted: true });
      assert.equal(openRows(away, job).length, 0);
      const talk = await heldTalk('arabic:1');
      await onGateShelf(undefined, job, async (talks) => talks.put(talk));
      assert.ok(fs.existsSync(path.join(home, 'talks', 'arabic-gate')));
      // beside the job's folder only the talks' own leases
      assert.deepEqual(fs.readdirSync(root).sort(),
        ['.talk-leases', rel.split('/')[0]]);
    });
}

test('a client job with no folder is refused, and none is made',
  async () => {
    const root = jobs();
    const job = 'C-0002-J001';
    const none = /C-0002-J001: no job folder/;
    const away = path.join(root, 'order.json');
    fs.writeFileSync(away, '{}');
    // reading finds no rows and makes no folder; every writer refuses
    assert.deepEqual(openRows(away, job), []);
    assert.throws(() => orderFileOf({ job }), none);
    await assert.rejects(onGateShelf(undefined, job, async () => {}), none);
    const out = path.join(root, 'x.verdict.json');
    talkShelf(root).put(await heldTalk('floor:logo'));
    assert.throws(() => holdRuled({ out, job, kind: 'logo', subject: 'm' },
      { id: 'floor:logo' }), none);
    assert.ok(!fs.existsSync(path.join(root, job)));
    assert.ok(!fs.existsSync(path.join(root, 'clients')));
  });

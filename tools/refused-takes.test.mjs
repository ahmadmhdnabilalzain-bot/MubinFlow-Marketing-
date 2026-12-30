// A picture the judge refuses every time: two takes and held, never more by
// itself; a go-on on its row buys exactly one more, judged as always; no
// other picture is touched. The seller and the seats are stand-ins.
import './lib/ts-load.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openRows } from './lib/held-rows.mjs';
import { JOB, orderAt } from './lib/refused-order-testkit.mjs';
function order() {
  return orderAt(fs.mkdtempSync(path.join(os.tmpdir(), 'refused-')));
}

test('refused every time: two takes, one more a go-on', async () => {
  const o = order();
  for (let day = 0; day < 4; day += 1) {
    assert.equal((await o.make('p1')).standIn, true);
  }
  assert.equal(o.sends(), 2);
  await o.make('p2');
  assert.equal(o.sends(), 4);
  for (const press of [1, 2, 3]) {
    // the piece's own row is the one row open while it is held
    o.cover('p1');
    assert.equal(openRows(path.join(o.dir, 'order.json'), JOB)
      .filter((r) => r.matter.includes('p1') && !r.covered).length, 0);
    await o.press('p1');
    for (let day = 0; day < 3; day += 1) await o.make('p1');
    await o.make('p2');
    assert.equal(o.sends(), 4 + press, `after go-on ${press}`);
  }
});

/** The files as the code before each picture had its own talk left them. */
function asBefore(dir) {
  for (const f of fs.readdirSync(dir, { recursive: true })) {
    const at = path.join(dir, f);
    if (!/\.jsonl?$/.test(at)) continue;
    const text = fs.readFileSync(at, 'utf8');
    fs.writeFileSync(at, text.replaceAll(':picture:p1-cover/made',
      ':picture/made'));
  }
}

test('a shared talk from before is taken on, nothing bought again',
  async () => {
    const o = order();
    await o.make('p1');
    assert.equal(o.sends(), 2);
    asBefore(o.dir);
    await o.make('p1');
    assert.equal(o.sends(), 2);
    await o.press('p1');
    await o.make('p1');
    assert.equal(o.sends(), 3);
  });

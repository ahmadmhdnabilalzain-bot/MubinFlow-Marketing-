// A picture the judge refuses every time: two takes and held, never more by
// itself; a go-on on its row buys exactly one more, judged as always; no
// other picture is touched. The seller and the seats are stand-ins.
import './lib/ts-load.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fakeFal, submits } from './lib/paid-kill-fal.mjs';
import { seed } from './lib/paid-kill-roads.mjs';
import { pictureOrStandIn } from './lib/social-pictures.mjs';
import { refusingSeat } from './lib/refusing-seat-testkit.mjs';
import { coverTalk, freeTalk } from './lib/social-talk-free.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { jobDir } from './lib/usage.mjs';

const JOB = 'INT-kill';

function order() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'refused-'));
  Object.assign(process.env, { FAL_KEY: 'stand-in', MF_JOBS_ROOT: root,
    MARKETING_PAID_JOBS: path.join(root, 'paid'), ORDER_DIR: root });
  seed(root, JOB);
  const log = path.join(root, 'fal.log');
  const seller = fakeFal(log);
  globalThis.fetch = async (url, o = {}) => {
    const g = await seller({ url: String(url), method: o.method ?? 'GET' });
    return new Response(g.body, { status: g.status, headers: g.headers });
  };
  const dir = jobDir(root, JOB);
  const seat = refusingSeat(root, JOB);
  const make = (id) => pictureOrStandIn({ prompt: `A loaf for ${id}`,
    job: JOB, piece: `${id} cover`, dir, ratio: '4:5',
    ask: seat, config: config(false),
    read: async () => ({ people: false, under21: false, why: '' }),
    look: async () => ({ ok: true }) });
  return { root, dir, make, sends: () => submits(log),
    cover: (id) => coverTalk({ folder: dir, job: JOB, id }),
    press: (id) => freeTalk({ folder: dir, job: JOB, id }) };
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

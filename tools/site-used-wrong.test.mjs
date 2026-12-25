// A producer that finds a used document wrong stops the hand-in, and
// the doubt is on file for that document's maker (4sm): the real host,
// the real store, the flow's own `make`; stand-in seats, no paid call.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { seedOrder } from './live/web-assemble/seed.mjs';

/** Every record the order's store was given, latest write last. */
const written = (dir) => {
  const at = path.join(dir, 'order.json.store');
  return fs.readdirSync(at, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.jsonl'))
    .flatMap((e) => fs.readFileSync(path.join(e.parentPath, e.name), 'utf8')
      .trim().split('\n'))
    .flatMap((l) => JSON.parse(l).ops ?? [])
    .map((op) => ({ kind: op.args?.[0], r: op.args?.[1] }));
};

test('a `wrong` sentence files nothing and reaches the maker', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'used-wrong-'));
  const dir = path.join(out, 'order');
  process.env.MF_STANDIN_WRONG = 'assessment-website@1';
  try {
    assert.throws(() => seedOrder(out),
      /doubt on assessment-website@1 went to the maker/);
  } finally { delete process.env.MF_STANDIN_WRONG; }
  const order = JSON.parse(fs.readFileSync(path.join(dir, 'order.json'),
    'utf8'));
  assert.ok(!order.signed.includes('website-brief'));
  const all = written(dir);
  const talk = all.findLast((x) => x.kind === 'consult'
    && x.r.ref?.artifact === 'assessment-website'
    && x.r.asker === 'account-manager').r;
  assert.equal(talk.to, 'web-developer');
  assert.equal(talk.state, 'open');
  assert.match(JSON.stringify(talk.turns), /names no menu we can find/);
  // the maker has a task of its own to answer on
  const task = all.findLast((x) => x.kind === 'task'
    && x.r.id === talk.consultTask).r;
  assert.equal(task.agent, 'web-developer');
  assert.equal(task.state, 'queued');
  fs.rmSync(out, { recursive: true, force: true });
});

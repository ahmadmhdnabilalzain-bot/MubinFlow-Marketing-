// W-WAVE1 review: what stands beside a build moves with it, one run at a
// time builds an order, and a refused filing is never replayed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { asideBuild, inBuild, recover } from './lib/site-build/swap.mjs';
import { fileMade } from './lib/website-steps.mjs';
import { paidOnce } from './lib/website-paid.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'review-'));
const put = (f, text) => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text);
};
const read = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
const build = (dir, page, settings) => {
  put(path.join(dir, 'index.html'), page);
  if (settings) put(`${dir}.server.json`, settings);
};

test('the form\'s settings move with their build', () => {
  const out = path.join(tmp(), 'build');
  const first = asideBuild(out);
  build(first.dir, 'one', 'consent one');
  first.keep();
  assert.equal(read(`${out}.server.json`), 'consent one');
  const next = asideBuild(out);
  build(next.dir, 'two', 'consent two');
  next.keep();
  assert.equal(read(`${out}.server.json`), 'consent two');
  const no = asideBuild(out);
  build(no.dir, 'bad', 'consent bad');
  no.refuse();
  assert.equal(read(`${out}.server.json`), 'consent two');
  assert.equal(read(`${out}-refused.server.json`), 'consent bad');
  const bare = asideBuild(out);
  build(bare.dir, 'three');
  bare.keep();
  assert.equal(read(`${out}.server.json`), null);
});

test('a stop between the renames is mended, settings and all', () => {
  const half = path.join(tmp(), 'build');
  build(`${half}-previous`, 'good', 'good settings');
  recover(half);
  assert.equal(read(path.join(half, 'index.html')), 'good');
  assert.equal(read(`${half}.server.json`), 'good settings');
  // the new folder is in place, its settings not yet
  const late = path.join(tmp(), 'build');
  put(path.join(late, 'index.html'), 'new');
  put(`${late}-next.server.json`, 'new settings');
  recover(late);
  assert.equal(read(`${late}.server.json`), 'new settings');
});

test('one run at a time builds an order', async () => {
  const dir = tmp();
  const file = path.join(dir, 'order.json');
  put(file, '{"records":[]}');
  const out = path.join(dir, 'build');
  let open;
  const gate = new Promise((done) => { open = done; });
  const a = inBuild(out, { file, order: {} }, async (next, keep) => {
    put(path.join(next, 'index.html'), 'A');
    await gate;
    keep();
    return { ok: true };
  });
  const b = await inBuild(out, { file, order: {} }, async () => {
    throw new Error('two runs built at once');
  });
  assert.equal(b.ok, false);
  assert.match(b.message, /another run/);
  open();
  assert.equal((await a).ok, true);
  assert.equal(read(path.join(out, 'index.html')), 'A');
  assert.equal(fs.existsSync(path.join(dir, 'build.lock')), false);
});

test('the record is read afresh before an unrecorded page is cleared',
  async () => {
    const dir = tmp();
    const file = path.join(dir, 'order.json');
    const out = path.join(dir, 'build');
    put(path.join(out, 'index.html'), 'good');
    put(file, JSON.stringify({ records: [{ artifact: 'website-build',
      buildDir: 'build' }] }));
    await inBuild(out, { file, order: { records: [] } },
      async () => ({ ok: false }));
    assert.equal(read(path.join(out, 'index.html')), 'good');
  });

test('a record the flow refuses is not replayed, by any caller', async () => {
  const file = path.join(tmp(), 'order.json');
  put(file, '{"records":[]}');
  let paid = 0;
  const make = () => paidOnce(file, 'website-build', async ({ ask }) => {
    await ask(async () => ({ text: `${paid += 1}` }))({ step: 'draft',
      model: 'm', system: 's', task: 't' });
    return { records: [{ artifact: 'website-build' }] };
  });
  const made = await make();
  const flow = { main: async () => { process.exitCode = 1; } };
  const filed = await fileMade('website-build', made, { file, flow });
  assert.equal(filed.ok, false);
  await make();
  assert.equal(paid, 2);
});

// The review's four faults that lose recordings, each as a test: a name
// is never written over, one name means one file, a half upload is never
// shown as kept, and a download never removes a file before it has one.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { keeper } from './lib/visit/agent/keeper.mjs';
import { list, put, SPARE } from './lib/visit/agent/shelf.mjs';
import { checkNames, storeName } from './lib/visit/agent/names.mjs';
import { fetchKept, listKept, sum, upload } from './lib/visit/kept.mjs';
import { fetchFile } from './lib/visit/client.mjs';
import { run, standIn } from './lib/visit/standin.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'shelf-'));
const s = { id: 'x', token: 'k' };
const dirs = () => fs.mkdtempSync(path.join(tmp, 'd-'));
const make = (name, text) => {
  const f = path.join(dirs(), name);
  fs.writeFileSync(f, text);
  return f;
};

async function serving(fn) {
  const root = dirs();
  const srv = keeper({ token: 'k', root, life: { begin() {}, end() {} } });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const via = (url, init) => fetch(url.replace(/^https:\/\/[^/]+/, base),
    init);
  try { await fn(via, root, base); } finally { srv.close(); }
}

test('S1: two recordings never share a name', async () => {
  const m = standIn();
  const first = (await run(m, 'record', { on: 'on' })).recording;
  assert.match(first, /^rec-\d{8}-\d{6}-a-001-desktop\.mp4$/);
  assert.match(storeName('rec-001-desktop.mp4', 'b', 0),
    /^19700101-000000-b-rec-001/);
  assert.equal(storeName(first, 'b', 0), first);
});

test('S1: a name held by other content is refused, both stay whole', () =>
  serving(async (via, root) => {
    const one = make('a.mp4', 'first visit');
    await upload(s, 'site', one, 'l', via);
    await assert.rejects(upload(s, 'site', make('a.mp4', 'second'), 'l', via),
      /already kept/);
    assert.equal(await sum(path.join(root, 'site/a.mp4')), await sum(one));
    await upload(s, 'site', one, 'l', via);
    assert.deepEqual(fs.readdirSync(path.join(root, 'site')).sort(),
      ['a.mp4', 'a.mp4.sha256']);
  }));

test('S2: a name with / or # means no file at all', () =>
  serving(async (via, root, base) => {
    const f = make('b.mp4', 'x');
    for (const site of ['a/b', 'a#1', 'a?x', '..']) {
      await assert.rejects(upload(s, site, f, 'l', via), /plain file name/);
    }
    assert.throws(() => checkNames('a', 'x#y'));
    const extra = await fetch(`${base}/part/a/b/c?upload=0123456789&offset=0`,
      { method: 'PUT', body: 'x', headers: { 'x-token': 'k' } });
    assert.equal(extra.status, 400);
    assert.equal(fs.readdirSync(root).length, 0);
  }));

test('S3: a half or failed upload is not listed and harms nothing', () =>
  serving(async (via, root, base) => {
    const good = make('c.mp4', 'good copy');
    await upload(s, 'site', good, 'l', via);
    const head = { 'x-token': 'k' };
    const part = `${base}/part/site/half.mp4?upload=abcdef0123&offset=0`;
    await fetch(part, { method: 'PUT', body: 'half', headers: head });
    assert.deepEqual((await listKept(s, 'site', via)).map((r) => r.name),
      ['c.mp4']);
    assert.equal(list(root, 'site', true).length, 2);
    await assert.rejects(fetchKept(s, 'site/half.mp4', dirs(), via));
    const bad = await fetch(`${base}/done/site/half.mp4?upload=abcdef0123`
      + '&bytes=9&sha256=00', { headers: head });
    assert.equal(bad.status, 400);
    assert.equal(await sum(path.join(root, 'site/c.mp4')), await sum(good));
  }));

test('a full store refuses a part instead of failing', async () => {
  await assert.rejects(put([], path.join(dirs(), 'a'), 'abcdef0123', 0,
    () => SPARE - 1), /store is full/);
});

test('S4: a download that fails leaves the file that was there', async () => {
  const out = dirs();
  fs.writeFileSync(path.join(out, 'r.mp4'), 'mine');
  const fail = async () => ({ ok: false, status: 502 });
  await assert.rejects(fetchFile(s, 'r.mp4', out, fail));
  await assert.rejects(fetchKept(s, 'site/r.mp4', out, async (url) =>
    (url.includes('/list') ? new Response(JSON.stringify([{ name: 'r.mp4',
      bytes: 4, sha256: 'x' }])) : { ok: false, status: 502 })));
  assert.equal(fs.readFileSync(path.join(out, 'r.mp4'), 'utf8'), 'mine');
});

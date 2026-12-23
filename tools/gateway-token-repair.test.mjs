// A token half set, or a secret gone from the Worker, is found and mended.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { run, shaOf } from './gateway-token.mjs';

const ENV = { CLOUDFLARE_ACCOUNT_ID: 'a', CLOUDFLARE_API_TOKEN: 't' };
const home = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(),
  'gt-')), 'token');

/** A stand-in for the Worker's secrets; `failOn` fails that PUT once. */
function worker(held = {}) {
  const w = { held, failOn: null };
  w.fetch = async (url, o = {}) => {
    if (o.method !== 'PUT') {
      return { ok: true, json: async () => ({ result:
        Object.keys(w.held).map((name) => ({ name })) }) };
    }
    const { name, text } = JSON.parse(o.body);
    if (w.failOn === name) { w.failOn = null; return { ok: false,
      status: 500 }; }
    w.held[name] = text;
    return { ok: true };
  };
  return w;
}
const go = (argv, w, file) => run(argv, ENV, { file, fetch: w.fetch });
const kept = (file) => fs.readFileSync(file, 'utf8').trim();

for (const failOn of ['TOKEN_SHA256', 'SIGNING_KEY']) {
  test(`a rotate that fails at ${failOn} is finished next time`, async () => {
    const file = home();
    const w = worker();
    await go(['create'], w, file);
    w.failOn = failOn;
    await assert.rejects(go(['rotate'], w, file), /setting/);
    const r = await go(['create'], w, file);
    assert.equal(r.mode, 'repaired');
    assert.equal(w.held.TOKEN_SHA256, shaOf(kept(file)));
    assert.ok(w.held.SIGNING_KEY);
    assert.equal(fs.existsSync(`${file}.pending`), false);
  });
}

test('a secret lost on the Worker is set again, the token kept', async () => {
  const file = home();
  const w = worker();
  await go(['create'], w, file);
  const before = kept(file);
  delete w.held.TOKEN_SHA256;
  const r = await go(['create'], w, file);
  assert.equal(r.mode, 'repaired');
  assert.equal(kept(file), before);
  assert.equal(w.held.TOKEN_SHA256, shaOf(before));
});

test('a whole pair is left alone', async () => {
  const file = home();
  const w = worker();
  await go(['create'], w, file);
  const held = { ...w.held };
  await assert.rejects(go(['create'], w, file), /use rotate/);
  assert.deepEqual(w.held, held);
});

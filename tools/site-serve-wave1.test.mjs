// W-WAVE1: the local servers of the site checks answer a bad address and
// never stay listening after a check that could not start. A client's
// change that was stopped part way is never left half done.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { serve } from './lib/site-vitals.mjs';
import { siteQaFaults } from './lib/site-qa.mjs';
import { layoutFaults } from './lib/site-build/gates.mjs';
import { returnSiteDoc } from './lib/site-return.mjs';
import { openMakeHost, docOf } from './lib/make-host.mjs';
import { approvalOrder, orderOf }
  from './fixtures/site-approval-order.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'serve-'));
fs.mkdirSync(path.join(dir, 'en'));
fs.writeFileSync(path.join(dir, 'en', 'index.html'), '<title>t</title>');
fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html><html '
  + 'lang="en"><title>t</title><h1>T</h1><a href="http://[">Bad</a></html>');

const status = (url, at) => new Promise((resolve, reject) => {
  const u = new URL(url);
  http.get({ host: u.hostname, port: u.port, path: at }, (r) => {
    r.resume();
    resolve(r.statusCode);
  }).on('error', reject);
});

test('the vitals server answers a malformed address and stays up',
  async () => {
    const s = await serve(dir);
    try {
      assert.equal(await status(s.url, '/%E0%A4%A'), 404);
      assert.equal(await status(s.url, '/../../etc/passwd'), 404);
      assert.equal(await status(s.url, '/en'), 200);
      assert.equal(await status(s.url, '/en/?x=1'), 200);
    } finally { await s.close(); }
  });

test('a link that is no address is a fault, not a crash', async () => {
  const faults = await siteQaFaults(path.join(dir, 'index.html'),
    { widths: [390] });
  assert.match(faults.join('; '), /which is no address/);
});

test('a browser that will not start leaves no server listening',
  async () => {
    const open = () => process.getActiveResourcesInfo()
      .filter((r) => r === 'TCPServerWrap').length;
    const before = open();
    process.env.MARKETING_SITE_CHROMIUM = path.join(dir, 'none');
    try {
      await assert.rejects(siteQaFaults(path.join(dir, 'index.html')));
      await assert.rejects(layoutFaults(dir, ['index.html'], []));
    } finally { delete process.env.MARKETING_SITE_CHROMIUM; }
    assert.equal(open(), before);
  });

test('a change stopped before the order was written finishes when asked '
  + 'again', async () => {
  const { file } = await approvalOrder();
  const note = 'Say we deliver on Sundays.';
  const ask = (write) => returnSiteDoc(file, 'website-copy',
    { change: note, by: 'Sara' }, { read: () => orderOf(file), write });
  const save = (_f, o) => fs.writeFileSync(file, JSON.stringify(o));
  await assert.rejects(ask(() => { throw new Error('stopped'); }),
    /stopped/);
  const was = process.exitCode;
  await ask(save);
  assert.equal(process.exitCode, was);
  const order = orderOf(file);
  assert.equal(order.docChanges.length, 1);
  assert.ok(!order.awaiting.some((a) => a.artifact === 'website-copy'));
  const w = await openMakeHost(file, order);
  try {
    const { envelope } = (await docOf(w, 'website-copy')).record;
    assert.equal(envelope.openItems.filter((i) => i.item
      === `The client asks: ${note}`).length, 1);
  } finally { await w.close(); }
  assert.deepEqual(fs.readdirSync(path.dirname(file), { recursive: true })
    .filter((f) => String(f).endsWith('.tmp')), []);
});

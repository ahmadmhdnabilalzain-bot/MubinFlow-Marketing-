// W-WAVE1: the local servers of the site checks answer a bad address and
// never stay listening after a check that could not start.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { serve } from './lib/site-vitals.mjs';
import { siteQaFaults } from './lib/site-qa.mjs';
import { layoutFaults } from './lib/site-build/gates.mjs';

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

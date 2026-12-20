// LEDGER 4qt: no client-facing path offers hosting by us.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanNoHosting } from './no-hosting-scan.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

test('4qt: no client-facing path offers hosting by us', () => {
  const r = scanNoHosting(ROOT);
  assert.deepEqual(r.found, [], 'we never host a client site: '
    + JSON.stringify(r.found.slice(0, 5)));
});

test('4qt: the scan finds a planted offer to host', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nohost-'));
  fs.mkdirSync(path.join(dir, 'skills/x'), { recursive: true });
  const f = path.join(dir, 'skills/x/offer.md');
  fs.writeFileSync(f, 'Hosting is your choice: you host, or we host on '
    + 'Cloudflare for AED 500 a year.\n');
  const planted = scanNoHosting(dir, ['skills']);
  assert.ok(planted.found.some((x) => x.rule === 'we-host'));
  fs.writeFileSync(f, 'We never host a site: it comes as a zip.\n');
  assert.deepEqual(scanNoHosting(dir, ['skills']).found, []);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('4qt: the open pricing line for hosting stays in view', () => {
  const r = scanNoHosting(ROOT);
  assert.ok(r.pending.length <= 1, JSON.stringify(r.pending));
});

const scanned = (text) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nohost-'));
  fs.mkdirSync(path.join(dir, 'skills/x'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'skills/x/a.md'), `${text}\n`);
  const r = scanNoHosting(dir, ['skills']).found;
  fs.rmSync(dir, { recursive: true, force: true });
  return r.map((x) => x.rule);
};

test('4qt: an Arabic denial is allowed, an Arabic offer is refused', () => {
  const nostd = String.fromCharCode(0x644, 0x627);
  const verb = String.fromCharCode(0x646, 0x633, 0x62a, 0x636, 0x64a,
    0x641);
  const our = String.fromCharCode(0x646, 0x62d, 0x646);
  // "we do not host your site", "and we do not host", "we host your site"
  assert.deepEqual(scanned(`${our} ${nostd} ${verb} x`), []);
  assert.deepEqual(scanned(`x ${String.fromCharCode(0x648)}${nostd} `
    + `${verb}.`), []);
  assert.deepEqual(scanned(`${our} ${verb} x ${String.fromCharCode(
    0x645, 0x62c, 0x627, 0x646, 0x627)}`), ['arabic']);
  assert.deepEqual(scanned(`${verb} x`), ['arabic']);
});

test('4qt: an English denial is allowed, an offer is refused', () => {
  assert.deepEqual(scanned('We never host your site.'), []);
  assert.deepEqual(scanned('We do not offer hosting; you host it.'), []);
  assert.deepEqual(scanned('We host your site on our own hosting.'),
    ['we-host', 'our-hosting']);
  assert.deepEqual(scanned('Free hosting for a year.'),
    ['hosting-included']);
});

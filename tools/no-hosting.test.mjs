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
  fs.writeFileSync(f, 'نحن نستضيف موقعك مجاناً.\n');
  assert.ok(scanNoHosting(dir, ['skills']).found.some((x) =>
    x.rule === 'arabic'), 'an Arabic offer is found');
  fs.writeFileSync(f, 'لا نبيع النطاقات ولا نستضيف.\n');
  assert.deepEqual(scanNoHosting(dir, ['skills']).found, []);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('4qt: the open pricing line for hosting stays in view', () => {
  const r = scanNoHosting(ROOT);
  assert.ok(r.pending.length <= 1, JSON.stringify(r.pending));
});

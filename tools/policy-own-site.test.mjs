// Client sites: we hold no access and hand over a zip with a guide (4qt,
// 4rz). Only our own site's DNS is ever changed, on the owner's yes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const GONE = ['read-and-back-up-client-host', 'delete-stored-host-access'];
const FILES = ['org/release-policy/web-developer.json',
  'packages/contract/src/marketing-policy.ts'];

test('no policy class reads, backs up or stores a client host access', () => {
  for (const f of FILES) {
    for (const id of GONE) assert.ok(!read(f).includes(id), `${f}: ${id}`);
  }
});

test('the DNS class is for our own site, on the owner\'s yes', () => {
  const c = JSON.parse(read(FILES[0])).classes
    .find((x) => x.id === 'change-dns-and-mail-records');
  assert.match(c.what, /our own site/u);
  assert.equal(c.person, 'operator');
});

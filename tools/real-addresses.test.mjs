// The repository is public: no tracked file holds an address that could
// be somebody's. UAE mobile numbers are held to the same by
// secret-scan.test.mjs, with its own list.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadReasons, realAddresses, trackedTexts }
  from './lib/real-addresses.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const reasons = loadReasons(ROOT);
// put together here so that this file holds no such address itself
const at = (local, domain) => `${local}@${domain}`;

test('no tracked file holds a real address', () => {
  const found = [];
  let read = 0;
  for (const { path, text } of trackedTexts(ROOT)) {
    read += 1;
    for (const a of realAddresses(text, path, reasons)) {
      found.push(`${path}: address at ${a.split('@')[1]}`);
    }
  }
  assert.ok(read > 1000, 'the tracked files were not found');
  assert.deepEqual(found, []);
});

test('planted: a company address is found', () => {
  const real = at('accounts', 'acme-trading.ae');
  assert.deepEqual(realAddresses(`write to ${real}`, 'a.ts', reasons),
    [real]);
});

test('planted: invented, listed and lesson ids pass', () => {
  for (const [a, file] of [[at('someone', 'example.com'), 'a.ts'],
    [at('a', 'b.ae'), 'a.ts'], [at('support', 'fal.ai'), 'a.ts'],
    [at('logo', '2x.png'), 'a.ts'],
    [at('nav-short-menu', 'arup.com'), 'lab/x.json']]) {
    assert.deepEqual(realAddresses(a, file, reasons), [], a);
  }
  assert.equal(realAddresses(at('nav-short-menu', 'arup.com'), 'a.ts',
    reasons).length, 1);
});

test('every reason says something', () => {
  for (const group of Object.values(reasons)) {
    for (const [k, why] of Object.entries(group)) {
      assert.ok(why.length > 10, k);
    }
  }
});

test('an excused gmail address is one Gmail cannot issue', () => {
  // under six letters, or a sign Gmail never allows; one real licence
  // line of a third party is kept as published
  const cannot = (a) => {
    const local = a.split('@')[0].replace(/\./g, '');
    return local.length < 6 || /[^a-z0-9]/.test(local);
  };
  const real = Object.keys(reasons.addresses).filter((a) =>
    a.endsWith('@gmail.com') && !cannot(a)
    && !reasons.addresses[a].includes('licence'));
  assert.deepEqual(real, []);
});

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
    [`shots/${at('page', '0b71ed36.webm')}`, 'a.ts'],
    [at('nav-short-menu', 'arup.com'), 'lab/x.json']]) {
    assert.deepEqual(realAddresses(a, file, reasons), [], a);
  }
  assert.equal(realAddresses(at('nav-short-menu', 'arup.com'), 'a.ts',
    reasons).length, 1);
});

test('planted: a hyphenated lab id at a personal domain is found', () => {
  for (const domain of ['gmail.com', 'yahoo.co.uk', 'hotmail.com',
    'outlook.com', 'icloud.com', 'emirates.net.ae']) {
    const real = at('first-last', domain);
    assert.deepEqual(realAddresses(real, 'lab/x.json', reasons), [real]);
  }
});

test('planted: an address right after a slash is found', () => {
  const real = at('accounts', 'acme-trading.ae');
  for (const text of [`see /${real}`, `mailto://x/${real}`, `a/${real}`]) {
    assert.deepEqual(realAddresses(text, 'a.ts', reasons), [real], text);
  }
});

/** The entries whose reason is too short to be one. */
const unexplained = (all) => Object.values(all).flatMap((group) =>
  Object.entries(group).filter(([, why]) => why.length <= 10)
    .map(([k]) => k));

test('every reason says something', () => {
  assert.deepEqual(unexplained({ domains: { 'a.ae': 'ok', 'b.ae':
    'made up for a test' } }), ['a.ae']);
  assert.ok(Object.keys(reasons.domains).length > 10);
  assert.ok(Object.keys(reasons.addresses).length > 10);
  assert.deepEqual(unexplained(reasons), []);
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

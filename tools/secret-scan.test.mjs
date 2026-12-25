// A key pattern in any tracked file fails the check (LEDGER 4dl):
// keys live in the environment's secret forms, never in the repository.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const PATTERNS = [
  ['google key', /AIza[0-9A-Za-z_-]{30,}/],
  ['openai or anthropic key', /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{32,}/],
  ['github token', /\b(?:ghp|gho|ghs|ghu)_[A-Za-z0-9]{30,}|github_pat_\w{40,}/],
  ['aws key id', /\bAKIA[0-9A-Z]{16}\b/],
  ['slack token', /\bxox[abprs]-[A-Za-z0-9-]{20,}/],
  ['private key body',
    /-----BEGIN [A-Z ]*PRIVATE KEY-----\s*[A-Za-z0-9+/=]{40,}/],
  ['quoted api key value',
    /api[_-]?key["']?\s*[:=]\s*["'][A-Za-z0-9_-]{32,}["']/i],
];
// Made-up values the tests use on purpose: they say so in the value.
const FIXTURE = /EXAMPLE|TESTONLY|FAKE|DUMMY|PLACEHOLDER/;

// People's details (the repository is public): a free-mail address, a
// UAE mobile or a bearer token passes only when it is plainly made up.
const PERSONAL = [
  ['personal email address', new RegExp('[A-Za-z0-9._%+-]+@(?:'
    + 'gmail|googlemail|hotmail|outlook|yahoo|ymail|icloud|live|msn'
    + '|aol|proton|protonmail|gmx|yandex|yopmail|mailinator'
    + '|emirates\\.net|eim)\\.(?:com|ae|me|net)\\b', 'i')],
  // the last look-ahead spares the start of a random id
  ['UAE mobile number', new RegExp('(?<![\\w.])'
    + '(?:(?:\\+|00)?971[ \\-.()]{0,3}0?|0)5[024568]'
    + '(?:[ \\-.()]{0,2}\\d){7}(?!\\w|-\\w)')],
  ['bearer token', /\bBearer\s+[A-Za-z0-9._~+/-]{20,}/],
  ['app token', /\bmf[a-z]_[A-Za-z0-9_-]{20,}/],
];
// Each entry is invented for a test, or a third party's own licence
// line that has to stay as published.
const MADE_UP = new Set(['j.doe@gmail.com', 'jdoe@gmail.com',
  'salma@gmail.com', 't.u@gmail.com', 'tu@gmail.com',
  'an-invented.user@gmail.com', 'an-inventeduser@gmail.com',
  'q@yopmail.com', 'x.person@mailinator.com', 'med.kebdani@gmail.com']);

/** Counted up or down, one or two digits, or the 555 of films. */
function madeUpNumber(text) {
  const d = text.replace(/\D/g, '').slice(-7);
  const up = '01234567890123456789';
  const down = [...up].reverse().join('');
  return new Set(d).size <= 2 || /000|(\d)\1\1\1|^555/.test(d)
    || [up, down].some((run) => run.includes(d.slice(0, 6))
      || run.includes(d.slice(1)));
}

const madeUp = {
  'personal email address': (m) => MADE_UP.has(m.toLowerCase()),
  'UAE mobile number': madeUpNumber,
  'bearer token': (m) => /x{6}|wrong-token|abcdefgh|resource_/i.test(m)
    || FIXTURE.test(m),
  'app token': (m) => FIXTURE.test(m),
};

// A content hash in the knowledge index is hex and can read as a
// number: that one field is blanked, the rest of the file is scanned.
const INDEX_HASH = /("hash":\s*")([0-9a-f]+)(?=")/g;
const scanned = (text, file) => (file.startsWith('knowledge-index/')
  ? text.replace(INDEX_HASH, (_, key, hex) => key + 'x'.repeat(hex.length))
  : text);

/** Personal findings in one text: [pattern name, matched text]. */
export function scanPersonal(raw, file = '') {
  const text = scanned(raw, file);
  return PERSONAL.flatMap(([name, re]) =>
    [...text.matchAll(new RegExp(re.source, `${re.flags}g`))]
      .filter((m) => !madeUp[name](m[0]))
      .map((m) => [name, `at character ${m.index}`]));
}

/** The findings in one text: [pattern name, matched text]. */
export function scanText(text) {
  const out = [];
  for (const [name, re] of PATTERNS) {
    const g = new RegExp(re.source, re.flags + 'g');
    for (const m of text.matchAll(g)) {
      if (!FIXTURE.test(m[0])) out.push([name, m[0].slice(0, 12) + '...']);
    }
  }
  return out;
}

// the whole repository, from wherever the test is started
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const at = (f) => path.join(ROOT, f);
const tracked = () => execFileSync('git', ['ls-files', '-z'],
  { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0')
  .filter(Boolean);

test('4dl: no tracked file carries a key pattern', () => {
  const hits = [];
  for (const f of tracked()) {
    if (!fs.existsSync(at(f))) continue;
    const buf = fs.readFileSync(at(f));
    if (buf.includes(0)) continue;
    for (const [name, at] of scanText(buf.toString('utf8'))) {
      hits.push(`${f}: ${name} (${at})`);
    }
  }
  assert.deepEqual(hits, [], `keys in tracked files:\n${hits.join('\n')}`);
});

test('4dl: no real .env file is tracked', () => {
  const bad = tracked().filter((f) => /(^|\/)\.env(\.|$)/.test(f)
    && !/\.(example|sample)$/.test(f));
  assert.deepEqual(bad, []);
});

test('4dl: the scan catches each key shape and spares fixtures', () => {
  const cases = [
    'AIza' + 'a'.repeat(35), 'sk-' + 'a1'.repeat(20),
    'sk-ant-' + 'b2'.repeat(20), 'ghp_' + 'c3'.repeat(20),
    'AKIA' + 'Q'.repeat(16), 'xoxb-' + '1'.repeat(24),
    '-----BEGIN PRIVATE KEY-----\n' + 'MIIE'.repeat(20),
    'api_key = "' + 'd4'.repeat(20) + '"'];
  for (const c of cases) assert.ok(scanText(c).length > 0, c.slice(0, 14));
  assert.deepEqual(scanText('AKIAIOSFODNN7EXAMPLE'), []);
  assert.deepEqual(scanText('the -----BEGIN PRIVATE KEY----- line'), []);
});

test('public repository: no personal detail or token is tracked', () => {
  const hits = [];
  for (const f of tracked()) {
    if (!fs.existsSync(at(f))) continue;
    const buf = fs.readFileSync(at(f));
    if (buf.includes(0)) continue;
    for (const [name, at] of scanPersonal(buf.toString('utf8'), f)) {
      hits.push(`${f}: ${name} (${at})`);
    }
  }
  assert.deepEqual(hits, [], `personal details:\n${hits.join('\n')}`);
});

test('the personal scan catches real shapes, spares made-up', () => {
  // built from pieces, so this file does not trip its own scan
  const real = ['some.one' + '@gmail.com', '05' + '2 918 4736',
    '+9715' + '49184736', 'Bearer ' + 'q7Rk'.repeat(6),
    'mfa_' + 'Zt4q'.repeat(6)];
  for (const c of real) assert.equal(scanPersonal(c).length, 1, c.slice(0, 4));
  for (const c of ['salma@gmail.com', 'owner@kestrel.example',
    '0501234567', '+971 50 000 0000', '058 555 0618',
    '05' + '484436-66be-4283',
    'Bearer ACC-1-xxxxxxxxxxxx', 'Bearer <access>']) {
    assert.deepEqual(scanPersonal(c), [], c);
  }
});

test('only the hash field of a knowledge-index file is spared', () => {
  const digits = '05' + '29184736';
  const hash = `{"hash": "${digits}"}`;
  const index = 'knowledge-index/a.json';
  assert.deepEqual(scanPersonal(hash, index), []);
  assert.equal(scanPersonal(hash, 'org/a.json').length, 1);
  assert.equal(scanPersonal(`{"tags": ["${digits}"]}`, index).length, 1);
  assert.equal(scanPersonal(`{"hash": "call ${digits}"}`, index).length, 1);
});

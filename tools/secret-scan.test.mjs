// A key pattern in any tracked file fails the check (LEDGER 4dl):
// keys live in the environment's secret forms, never in the repository.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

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

const tracked = () => execFileSync('git', ['ls-files', '-z'],
  { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0').filter(Boolean);

test('4dl: no tracked file carries a key pattern', () => {
  const hits = [];
  for (const f of tracked()) {
    if (!fs.existsSync(f)) continue;
    const buf = fs.readFileSync(f);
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

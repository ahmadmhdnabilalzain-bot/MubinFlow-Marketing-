// No client password is ever asked, taken or stored (LEDGER 4rz): no
// field, parameter or store for one, anywhere in the product's code.
// A client's order is handed over as a zip and a guide, so no road of
// theirs takes a host key or an application password either (4qt).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { takeClientActs } from './lib/pick-lock.mjs';

const WORD = '(?:pass|passwd|password)';
const RULES = [
  ['a password field', new RegExp(`name=["']${WORD}["']`)],
  ['a password read from a form',
    new RegExp(`(?:get|text)\\((?:f, )?["']${WORD}["']\\)`)],
  ['a password parameter',
    /\bpass(?:word|wd)\??: string|user\w*: string[;,]\s*pass\??: string/],
  ['a stored client login', /assisted-login|KeepLogin|OpenLogin/],
  ['a text that takes a login', /with your login|give your login/i],
];
// the private staging login of our own account, never a client's
const OURS = new RegExp('review\\??: \\{ user: string; pass: string \\}|'
  + 'basicAuth = \\(user: string, pass: string\\)', 'g');

// the pages and their server: every one of them is a client's road
const ROADS = [
  ['a masked field', /type=["']password["']/],
  ['a host key kept for a client',
    /job-host-access|HOST_PURPOSE|giveAccess/],
  ['an application password', /connect-wordpress|appPassword/],
];

/** What in one file asks, takes or stores a client password. */
function faultsIn(file, text) {
  const code = text.replace(OURS, '');
  const rules = /^apps\/[^/]+\/src\//.test(file)
    ? [...RULES, ...ROADS] : RULES;
  const found = rules.filter(([, re]) => re.test(code))
    .map(([name]) => `${file}: ${name}`);
  return found;
}

const product = () => execFileSync('git', ['ls-files', 'apps/*/src/*',
  'packages/*/src/*'], { encoding: 'utf8' }).split('\n')
  .filter((f) => /\.(tsx?|mjs|json)$/.test(f) && fs.existsSync(f));

test('the check names each way a password could come back', () => {
  for (const planted of ['<Input name="pass" />', 'text(f, "password")',
    'f.get("pass")', 'type In = { user: string; pass: string }',
    'password?: string', '"assisted-login"',
    '"We do it for you, with your login."',
    '<Input name="token" type="password" />', 'get(c, "job-host-access", j)',
    'import x from "@payroll/marketing-connect-wordpress"']) {
    assert.equal(faultsIn('apps/web/src/x.tsx', planted).length, 1, planted);
  }
  assert.deepEqual(faultsIn('packages/x/src/a.ts',
    'review: { user: string; pass: string };'), []);
});

test('no client password field, parameter or store in the product', () => {
  const files = product();
  assert.ok(files.length > 500, `only ${files.length} files read`);
  assert.deepEqual(files.flatMap((f) =>
    faultsIn(f, fs.readFileSync(f, 'utf8'))), []);
});

test("a client's host access never reaches their order", () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'road-')),
    'order.json');
  fs.writeFileSync(file, '{"client":"demo"}');
  assert.equal(takeClientActs(file, { access: { secretRef: 'r' } }), false);
  assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).hostAccess,
    undefined);
});

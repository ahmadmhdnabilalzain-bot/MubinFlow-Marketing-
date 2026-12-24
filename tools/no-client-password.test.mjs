// No client password is ever asked, taken or stored (LEDGER 4rz): no
// field, parameter or store for one, anywhere in the product's code.
// A masked field for an access token is not a password.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import test from 'node:test';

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

/** What in one file asks, takes or stores a client password. */
function faultsIn(file, text) {
  const code = text.replace(OURS, '');
  const found = RULES.filter(([, re]) => re.test(code))
    .map(([name]) => `${file}: ${name}`);
  const masked = text.match(/<[Ii]nput\b[^>]*type="password"/g) ?? [];
  if (masked.some((m) => !m.includes('name="token"'))) {
    found.push(`${file}: a masked field that is not a token's`);
  }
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
    '<Input name="key" dir="ltr" type="password" />']) {
    assert.equal(faultsIn('apps/web/src/x.tsx', planted).length, 1, planted);
  }
  assert.deepEqual(faultsIn('apps/web/src/x.tsx',
    '<Input name="token" type="password" />'), []);
  assert.deepEqual(faultsIn('packages/x/src/a.ts',
    'review: { user: string; pass: string };'), []);
});

test('no client password field, parameter or store in the product', () => {
  const files = product();
  assert.ok(files.length > 500, `only ${files.length} files read`);
  assert.deepEqual(files.flatMap((f) =>
    faultsIn(f, fs.readFileSync(f, 'utf8'))), []);
});

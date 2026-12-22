// LEDGER 4xc: nothing connects a social account from outside the app.
// The connect call leaves only through the app's own connect button
// doors; a tool or script that makes it fails here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

/** The doors behind the app's connect button, and the connector. */
const DOORS = new Set(['packages/host-prod/src/ads-accounts.ts',
  'packages/worker-service/src/schedule-ports.ts']);
const CONNECTOR = /^packages\/connect-zernio\/src\//;
const CALL = new RegExp(['zernio\\??\\.connect\\(', 'connectRequest\\(',
  'api\\.zernio\\.com/v\\d/connect'].join('|'), 'i');
const EXEMPT = /(^|\/)tests?\/|\.test\.[a-z]+$/;

export const outsideCalls = (file, text) => (DOORS.has(file)
  || CONNECTOR.test(file) || EXEMPT.test(file) || !CALL.test(text)
  ? [] : [file]);

const files = () => execFileSync('git', ['ls-files', '--cached',
  '--others', '--exclude-standard', '*.ts', '*.tsx', '*.mjs', '*.js',
  '*.py', '*.sh'], { encoding: 'utf8' }).split('\n')
  .filter((f) => f && fs.existsSync(f));

test('4xc: a script that connects an account is caught', () => {
  assert.deepEqual(outsideCalls('tools/x.mjs',
    'await zernio.connect({ platform: "tiktok" })'), ['tools/x.mjs']);
  assert.deepEqual(outsideCalls('tools/x.sh',
    'curl -X POST https://api.zernio.com/v2/connections'), ['tools/x.sh']);
});

test('4xc: only the app\'s connect doors make the connect call', () => {
  const found = files().flatMap((f) =>
    outsideCalls(f, fs.readFileSync(f, 'utf8')));
  assert.deepEqual(found, []);
});

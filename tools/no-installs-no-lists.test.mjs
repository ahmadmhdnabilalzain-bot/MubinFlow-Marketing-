// We run no app-install ads and build no audience from a customer list:
// neither can come back unseen.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';

const WHERE = [':(glob)packages/*/src/**', ':(glob)apps/web/src/**',
  'org/client-arabic/groups', 'org/client-arabic/records', 'org/intake'];
const GONE = '\\bapp[-_ ]?(install|promotion)|OUTCOME_APP|goals\\.installs'
  + '|installs: "|customerList|customer-list-and-email'
  + '|customer-list"|kind: z\\.literal\\("app"\\)';
/** The guard that refuses a list, and a name Google reserves. */
const GUARD = ['packages/engine/src/marketing/flags.ts',
  'packages/engine/src/marketing/flags-routes.ts',
  'packages/engine/src/marketing/utm-events.ts',
  'packages/contract/src/marketing-policy.ts',
  // reads an old stored document without the field that left
  'packages/marketing/src/marketing/ports/stored-upgrade.ts'];

const hits = () => {
  try {
    return execFileSync('git', ['grep', '-nIiE', GONE, '--', ...WHERE],
      { encoding: 'utf8', maxBuffer: 1e8 }).trim().split('\n');
  } catch (e) {
    if (e.status === 1) return [];
    throw e;
  }
};

test('no app installs and no customer-list audiences are left', () => {
  const left = hits().filter((h) => !GUARD.includes(h.split(':')[0])
    && !/use-customer-list|We do not run app-install/.test(h));
  assert.deepEqual(left.map((h) => h.slice(0, 120)), []);
});

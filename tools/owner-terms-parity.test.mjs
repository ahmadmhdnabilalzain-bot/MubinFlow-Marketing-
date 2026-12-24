// The TypeScript copy of the owner-terms gate answers as the .mjs one
// does: same faults for the same text, at every place.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { register } from 'tsx/esm/api';
import { clientTextFaults } from './lib/owner-terms-gate.mjs';
import { TABLE_FILE, tableText } from './gen-owner-terms.mjs';

register();
const TS = await import(new URL(
  '../packages/marketing/src/marketing/owner-terms-gate.ts',
  import.meta.url).href);

const PLACES = ['reply', 'brief', 'mail', 'mail:scheduling',
  'mail:campaigns', 'post-copy', 'page-text'];
const TEXTS = [
  'We publish to your account only after you approve.',
  'On a second package, I will check with the team and come back.',
  'مبين فلو - للتسويق', 'Hosting: what hosting would cost.',
  'VAT: UAE VAT is 5%. The tax invoice shows the VAT amount.',
  'I will send you a quote and timeline for the third round.',
  'Account Manager, MubinFlow', 'Kind regards, MubinFlow - Marketing',
  'We have no discount figure to quote today.',
  'سننشر المنشورات على حسابكم بعد الموافقة.',
  'We do not post, host, or quote. No VAT is charged.',
  '<style>.a{}</style><p>Built by MubinFlow</p>',
  'Your calendar is ready: 6 posts. Nothing is posted before you pay.',
  'لا نقدّم خصمًا ولا نذكر سعرًا. لا نستضيف المواقع.',
];

test('the table file is the one the generator writes', () => {
  const f = new URL('../' + TABLE_FILE, import.meta.url);
  assert.equal(fs.readFileSync(f, 'utf8'), tableText());
});

test('the two gates agree on every text at every place', () => {
  for (const text of TEXTS) {
    for (const where of PLACES) {
      const a = clientTextFaults(text, where);
      const b = TS.marketingOwnerTermClientFaults(text, where);
      assert.deepEqual(b, a, `${where}: ${text}`);
    }
  }
});

test('the two gates agree on whose a sum is (5ca)', () => {
  const theirs = ['My budget is three thousand dirhams.', 'كيكة ١٥٠ درهم'];
  for (const t of ['It is AED 5,000.', 'Around 5k dirhams.', 'AED 3,000.',
    'It comes to 3,000.', 'الكيكة بـ 150 درهم.', 'ثمانية آلاف درهم.',
    'Your budget is AED 3,000 a month.', '12 pieces a month.',
    "Say it's 5,000.", 'Yes, 5,000.',
    'We suggest AED 50 a day, paid to Google.',
    'نقترح ٥٠ درهماً لميتا.']) {
    assert.deepEqual(TS.marketingOwnerTermClientFaults(t, 'reply', theirs),
      clientTextFaults(t, 'reply', theirs), t);
  }
});

test('the TypeScript gate refuses a planted fault with its term', () => {
  assert.match(TS.marketingOwnerTermProblem('We can host your site and set up '
    + 'hosting.', 'mail'), /4qt/);
  assert.equal(TS.marketingOwnerTermProblem('Your calendar is ready.',
    'mail'), null);
  assert.throws(() => TS.marketingOwnerTermClientFaults('x', 'nowhere'),
    /no such place/);
});

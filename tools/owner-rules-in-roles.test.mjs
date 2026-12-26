// The owner-rule lines of every agent file carry the rulings, and a
// stale phrase that comes back fails here (LEDGER 4tx, 5dt).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { ownerTermsLines } from './lib/build-role.mjs';

const ROOT = new URL('../', import.meta.url);
const agents = () => fs.readdirSync(new URL('agents/', ROOT))
  .map((d) => [d, new URL(`agents/${d}/agent.md`, ROOT)])
  .filter(([, u]) => fs.existsSync(u))
  .map(([d, u]) => [d, fs.readFileSync(u, 'utf8').replace(/\s+/g, ' ')]);

// item: [entry, a phrase of the old text that must not come back]
const STALE = [
  ['4qr/4ry', /Two revision rounds per order, told up front/],
  ['4ft', /First preview at least five days before the due date/],
  ['4ft', /silence is approval/],
  ['4gj', /Intake is by straight questions/],
  ['4qq', /Prices are fixed by the price sheet/],
  ['4ru', /never show VAT/],
  ['4qq', /cost shows margin, never a price/],
  ['4gh', /for the invoice only, never a reason to decline\. \[4gh\]/],
  ['4so', /Outside talent \(UGC, photographers, shooters\)/],
  ['4kl', /On the agency's own site and its copy, say/],
];
export const staleOf = (text) => STALE.filter(([, re]) => re.test(text))
  .map(([id]) => id);

// item: [entry, a phrase every agent file must carry]
const NEEDED = [
  ['4rl', /never a round or quote \(4rl\)/],
  ['4rm', /silence never approves/],
  ['4ry', /48 hours of silence approves, never for a regulated client/],
  ['4rg', /30 days of silence after payment closes the order/],
  ['4lq', /\(4lq, 4rq, 4pj\)/],
  ['4qq', new RegExp('never\\s+quote\\s+or\\s+hint\\s+at\\s+any\\s+other\\s+'
    + 'price\\s+or\\s+a\\s+discount')
  ],
  ['4ru', /We charge no VAT \(4ru\)\./],
  ['4gh', /decline \(4gh\); the company stamp needs it \(4hw\)/],
  ['4kl', /never "AI", for our own work \(4kl\)/],
  ['4to', /\(4to\)/],
  ['4fq', /every nationality are audiences/],
  ['4ic', /No TikTok data purchase, Meta set-up step or reminder about either/],
  ['4sv', /"MubinFlow - <Product>".*\(4sv\)/],
  ['4sx', /only Marketing is live \(4sx\)/],
  ['4re', /checklist and the client's yes come first, then the payment link/],
  ['4sv', /a client's names stay exactly as the client writes them/],
  ['4zf', /Never name another company or brand in public work \(4yb, 4zf\)/],
  ['4ox', /except a cropped still of each on-screen Arabic caption/],
  ['4rh', /formal MSA unless asked for a dialect \(4rh\)/],
  ['4mn', /\(4mn\)/],
  ['4pu', /\(4pu\)/],
  ['4rk', /\(4rk\)/],
  ['4so', /\(4so\)/],
  ['4uk', /\[4uk, 4ul, 4un, 4uo\]/],
  ['4nr', /\(4nr\)/],
  ['4uc', /Pass mark 90 of 100.*\(4uc, 4tq\)/],
  ['4tq', /"fine or good" is returned \(4uc, 4tq\)/],
  ['4og', /\(4og\)/],
  ['4qo', /\(4qo\)/],
  ['4tz', /\(4tz\)/],
  ['4ty', /\(4ty\)/],
  ['4ua', /lifts 4ua/],
];
export const missingOf = (text) => NEEDED.filter(([, re]) => !re.test(text))
  .map(([id]) => id);

// a rule said once per agent file (D9, D12)
const ONCE = [/No claim of compliance, certification or regulator accept/,
  /UAE only: no other country/, /We charge no VAT/,
  /Pass mark 90 of 100/];
export const repeatedOf = (text) => ONCE.filter((re) => (
  text.match(new RegExp(re.source, 'g')) ?? []).length > 1).map(String);

test('no agent file carries a stale owner-rule phrase', () => {
  const all = agents();
  assert.equal(all.length, 23, 'agent files found');
  for (const [d, text] of all) assert.deepEqual(staleOf(text), [], d);
});

test('a planted stale copy of each phrase is caught', () => {
  const plants = ['Two revision rounds per order, told up front',
    'First preview at least five days before the due date; silence is'
      + ' approval', 'Intake is by straight questions',
    'Prices are fixed by the price sheet; never show VAT',
    'cost shows margin, never a price',
    'The trade licence is for the invoice only, never a reason to'
      + ' decline. [4gh]',
    'Outside talent (UGC, photographers, shooters): book at their own',
    'On the agency\'s own site and its copy, say "smart"'];
  const hit = new Set(staleOf(plants.join(' ')));
  for (const [id] of STALE) assert.ok(hit.has(id), `planted ${id}`);
});

test('every agent file carries the new lines, each citing its entry', () => {
  for (const [d, text] of agents()) {
    assert.deepEqual(missingOf(text), [], d);
  }
  assert.equal(missingOf('nothing').length, NEEDED.length);
});

test('compliance, UAE-only, VAT and the pass mark appear once', () => {
  for (const [d, text] of agents()) assert.deepEqual(repeatedOf(text), [], d);
  const twice = 'We charge no VAT. We charge no VAT.';
  assert.deepEqual(repeatedOf(twice).length, 1, 'a planted repeat fails');
});

// the order terms reach a seat from code, whole
const flat = (x) => x.replace(/\s+/g, ' ');

test('every agent file carries the order terms of the source', () => {
  const terms = flat(ownerTermsLines().join('\n'));
  assert.equal(agents().length, 23);
  for (const [d, text] of agents()) assert.ok(text.includes(terms), d);
});

test('owner terms say what each service gets, and no price', () => {
  const b = ownerTermsLines().join('\n');
  for (const id of ['4qs', '4qr', '4ry', '4rl', '4rq', '4yc', '4rd']) {
    assert.ok(b.includes(id), id);
  }
  assert.ok(!/price list|set price|monthly/i.test(b));
});

// 4rz: never take or use a client password; 4nr: per order, not monthly
const jsonOf = (p) => JSON.parse(fs.readFileSync(new URL(p, ROOT), 'utf8'));

test('the password never-item says take, store or use (4rz)', () => {
  const rows = jsonOf('org/release-policy/never.json').items
    ?? jsonOf('org/release-policy/never.json');
  const row = JSON.stringify(rows);
  assert.match(row, /Take, store or use a client password/);
  assert.ok(!/Take or store a password or card/.test(row), 'stale text');
});

test('the SEO artifacts are per order, not monthly (4nr)', () => {
  const ex = jsonOf('org/lifecycle/execution.json');
  const rp = jsonOf('org/lifecycle/reporting.json');
  const find = (o, k) => JSON.stringify(o).match(
    new RegExp(`"${k}":\\{[^{}]*?(?:\\{[^{}]*\\}[^{}]*?)*"cadence":"(\\w+)"`));
  assert.equal(find(ex, 'seo-change-set')[1], 'once');
  assert.equal(find(rp, 'ranking-report')[1], 'once');
  assert.equal(find({ a: { 'ranking-report': { cadence: 'monthly' } } },
    'ranking-report')[1], 'monthly', 'a planted monthly is read');
});

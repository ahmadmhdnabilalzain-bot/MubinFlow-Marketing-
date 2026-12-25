process.env.MF_USAGE_SERVICE ??= 'website';
// The intake gate of the visual flow (LEDGER 4lm, 4lc): a client job
// opens only with the signed intake of the chat; our own site may skip
// the chat only with a recorded stand-in brief, a file; nothing else
// skips it. Also: the gate's list of fields is the contract's.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { intakeProblems, signedIntakeProblems } from './lib/intake-gate.mjs';
import { EXISTING_BRAND, signedIntake } from './lib/intake-testkit.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools/visual-flow.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vintake-'));
const put = (name, v) => {
  const f = path.join(dir, name);
  fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v));
  return f;
};
const flow = (...a) => spawnSync('node', [tool, ...a], { encoding: 'utf8' });

test('our own site skips the chat only with a recorded stand-in brief', () => {
  const none = flow('init', path.join(dir, 'a.json'), '--job',
    'agency-only');
  assert.equal(none.status, 1);
  assert.match(none.stdout, /REFUSED no intake: our own site may skip/);
  assert.equal(fs.existsSync(path.join(dir, 'a.json')), false);
  const gone = flow('init', path.join(dir, 'b.json'), '--job', 'agency-only',
    '--stand-in-brief', path.join(dir, 'missing.md'));
  assert.match(gone.stdout, /is not a file with content/);
  const empty = flow('init', path.join(dir, 'c.json'), '--job',
    'agency-only', '--stand-in-brief', put('empty.md', ''),
    '--sector', 'consultancy');
  assert.equal(empty.status, 1);
  const brief = put('brief.md', '# Lead\'s written brief for our own site');
  const ok = flow('init', path.join(dir, 'd.json'), '--job', 'agency-only',
    '--stand-in-brief', brief, '--sector', 'consultancy');
  assert.equal(ok.status, 0, ok.stdout);
  const bare = flow('init', path.join(dir, 'f.json'), '--job',
    'agency-only', '--stand-in-brief', brief);
  assert.equal(bare.status, 1);
  assert.match(bare.stdout, /REFUSED order: no sector/);
  const order = JSON.parse(fs.readFileSync(path.join(dir, 'd.json'), 'utf8'));
  assert.deepEqual(order.intake, { kind: 'stand-in', file: brief });
});

test('a client job cannot use the stand-in, and needs the intake', () => {
  const brief = put('brief2.md', 'a brief');
  const s = flow('init', path.join(dir, 'e.json'), '--stand-in-brief', brief);
  assert.equal(s.status, 1);
  assert.match(s.stdout, /for our own site only/);
  const n = flow('init', path.join(dir, 'f.json'));
  assert.match(n.stdout, /a client job needs the signed intake/);
  const both = intakeProblems({ intake: 'x', standIn: brief, job: 'client' });
  assert.match(both[0], /not both/);
});

test('a signed intake of the chat opens a client job', () => {
  const f = put('intake.json', signedIntake());
  const r = flow('init', path.join(dir, 'g.json'), '--intake', f);
  assert.equal(r.status, 0, r.stdout);
  const o = JSON.parse(fs.readFileSync(path.join(dir, 'g.json'), 'utf8'));
  assert.deepEqual(o.intake, { kind: 'chat', file: f });
});

test('an intake missing a gate is refused', () => {
  const bad = (s, re) => assert.match(signedIntakeProblems(s).join('|'), re);
  assert.deepEqual(signedIntakeProblems(signedIntake()), []);
  const s = signedIntake();
  delete s.floor.contact;
  bad(s, /answer not given: contact/);
  bad(signedIntake({ clientConfirmedAt: undefined }),
    /client has not confirmed/);
  bad(signedIntake({ review: undefined }), /no recorded yes/);
  bad(signedIntake({ review: { ...signedIntake().review,
    enough: false } }), /no recorded yes/);
  bad(signedIntake({ review: { ...signedIntake().review,
    by: 'someone' } }), /no recorded yes/);
  bad(signedIntake({ review: { ...signedIntake().review,
    scenario: 'upgrade' } }), /judged another scenario/);
  bad(signedIntake({ scenario: 'upgrade' }),
    /an upgrade needs the website study/);
  bad(signedIntake({ scenario: 'later' }), /scenario is not/);
  bad(signedIntake({ brief: {} }), /brief is empty/);
  bad(signedIntake({ brandSource: undefined }), /brand source: it is not/);
  bad(signedIntake({ brandSource: { ...EXISTING_BRAND,
    confirmedByClient: false } }), /needs the client's confirmation/);
  bad(signedIntake({ brandSource: { kind: 'existing', logo: { file: 'a' },
    colours: [] } }), /brand source: /);
  const lg = signedIntake({ scenario: 'upgrade', websiteStudy: { read: true,
    logoFound: 'unknown', findings: [] }, review: { ...signedIntake().review,
    scenario: 'upgrade' } });
  bad(lg, /an upgrade has a logo on its site/);
  const no = { ...lg, websiteStudy: { ...lg.websiteStudy,
    logoFound: 'no' } };
  bad(no, /an upgrade has a logo on its site/);
  assert.deepEqual(signedIntakeProblems({ ...no, noLogoConfirmedAt:
    '2026-12-16T09:00:00.000Z' }), []);
  assert.deepEqual(signedIntakeProblems(signedIntake({
    brandSource: EXISTING_BRAND })), []);
  const up = signedIntake({ scenario: 'upgrade', websiteStudy: { read: true },
    brandSource: EXISTING_BRAND, review: { ...signedIntake().review,
      scenario: 'upgrade' } });
  assert.deepEqual(signedIntakeProblems(up), []);
  const f = put('bad.json', s);
  assert.match(intakeProblems({ intake: f, job: 'client' }).join(),
    /signed intake: answer not given: contact/);
});

test('no step on an order that has no intake', () => {
  const f = path.join(dir, 'old.json');
  fs.writeFileSync(f, JSON.stringify({ client: 'x', signed: [], paid: false,
    job: 'client', orderVersion: 1, records: [], sent: [] }));
  const r = flow('step', f, put('rec.json', { artifact: 'website-concept' }));
  assert.equal(r.status, 1);
  assert.match(r.stdout, /no intake on the order/);
});

// LEDGER 5bb, 5dq: the motion is chosen in the talk, before payment
test('the motion chosen in the talk is the order\'s choice', () => {
  const s = signedIntake();
  s.floor.motion = { value: 'Film, one short one', at: s.signedAt };
  const f = put('motion.json', s);
  const r = flow('init', path.join(dir, 'm.json'), '--intake', f);
  assert.equal(r.status, 0, r.stdout);
  const o = JSON.parse(fs.readFileSync(path.join(dir, 'm.json'), 'utf8'));
  assert.deepEqual(o.motion, { motion: 'film', by: { role: 'client' } });
});

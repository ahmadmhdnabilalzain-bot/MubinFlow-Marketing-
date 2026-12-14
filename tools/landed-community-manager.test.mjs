// Proves the E1R3 community-manager fixes landed (briefs/e1r3-fixes).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { cover, project, sample } from
  '../skills/community-manager/scripts/rates.mjs';
import { lintReply } from
  '../skills/community-manager/scripts/reply-lint.mjs';
import { flagRows, counts } from
  '../skills/community-manager/scripts/coordination-flags.mjs';

const ROOT = 'skills/community-manager';
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const flat = (s) => s.replace(/\s+/g, ' ');
const has = (file, phrase) => assert.ok(
  flat(read(file)).includes(phrase),
  `${ROOT}/${file} lacks "${phrase}"`);

function allMd(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'evals' ? [] : allMd(p);
    return p.endsWith('.md') ? [p] : [];
  });
}

// Start here entry: names the playbook first (when given), then words.
function entry(label) {
  const skill = read('SKILL.md');
  const start = skill.indexOf('## Start here');
  const end = skill.indexOf('## Scope');
  const block = flat(skill.slice(start, end));
  const at = block.indexOf(`[${label}]`);
  assert.ok(at >= 0, `SKILL.md Start here has no entry "${label}"`);
  const next = block.indexOf('- [', at + 1);
  return block.slice(at, next < 0 ? undefined : next);
}

function routed(label, words, firstLink) {
  const e = entry(label);
  for (const w of words) {
    assert.ok(e.includes(w), `Start here "${label}" lacks "${w}"`);
  }
  if (firstLink) {
    const links = [...e.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
    assert.ok(links.length >= 2 && links[0].includes(firstLink),
      `Start here "${label}" must name ${firstLink} first`);
  }
}

test('F1 cover arithmetic: method, route, headline', () => {
  has('frameworks/contact-hours-matrix-and-cover-gap.md',
    'Which hours count');
  has('frameworks/contact-hours-matrix-and-cover-gap.md',
    'A regulated event does not wait');
  has('frameworks/cover-budget-and-honest-figure.md',
    'Cover design for a part-time budget');
  has('frameworks/cover-budget-and-honest-figure.md',
    'The headline figure');
  has('frameworks/response-windows.md', 'cover-budget-and-honest-figure.md');
  has('frameworks/response-windows.md',
    'contact-hours-matrix-and-cover-gap.md');
  has('playbooks/write-community-rules.md', 'Which hours count');
  has('playbooks/write-community-rules.md', 'Hand-in check');
  routed('Contact hours', ['part-time', 'on-call', 'how many agents'],
    'write-community-rules');
  has('examples/cover-hours-nadra-optics.md', 'Which hours count');
  has('examples/cover-hours-nadra-optics.md', 'rates.mjs cover');
  has('frameworks/contact-hours-matrix-and-cover-gap.md', 'rates.mjs cover');
});

test('F2 a review reply must not confirm a visit', () => {
  has('frameworks/clinic-review-replies.md',
    "Strike the reviewer's own account");
  has('playbooks/reply-to-reviews.md', "Strike the reviewer's own account");
  has('playbooks/reply-to-reviews.md', 'reply-lint.mjs');
  has('playbooks/reply-to-reviews.md', 'Hand-in check');
  routed('Reviews from a patient', ['review from a patient'],
    'reply-to-reviews');
  has('examples/review-strike-dental.md',
    "Strike the reviewer's own account");
});

test('F3 Arabizi in a sensitive class, who reads Arabic', () => {
  has('frameworks/arabic-english-mixed.md', 'Who reads the Arabic');
  has('frameworks/arabic-english-mixed.md', 'No person does');
  has('playbooks/handle-complaints.md', 'Arabizi');
  has('playbooks/handle-complaints.md', 'Hand-in check');
  routed('Arabic, English, mixed', ['Arabizi', 'who checks the Arabic'],
    null);
  has('examples/arabizi-refund-complaint.md', 'Who reads the Arabic');
});

test('F4 conflicting orders: project, no cause, no hiding', () => {
  has('frameworks/incident-conflicting-orders.md',
    'Never hide criticism by keyword');
  has('frameworks/incident-conflicting-orders.md', 'rates.mjs project');
  has('frameworks/incident-conflicting-orders.md',
    'we are looking into it');
  has('playbooks/run-a-comment-crisis.md', 'Never hide criticism by keyword');
  has('playbooks/run-a-comment-crisis.md', 'Hand-in check');
  routed('Conflicting orders', ['hide by keyword'], 'run-a-comment-crisis');
  has('examples/conflicting-orders-night-delivery.md',
    'Never hide criticism by keyword');
});

test('F5 a copied post, and bystanders', () => {
  has('frameworks/intent-classes.md', 'A copied post, and bystanders');
  has('frameworks/intent-classes.md', 'coordination-flags.mjs');
  has('playbooks/triage-the-shift.md', 'A copied post, and bystanders');
  has('playbooks/triage-the-shift.md', 'Hand-in check');
  routed('Intent classes', ['copied from', 'new account'],
    'triage-the-shift');
  has('examples/copied-post-surge-zahra.md', 'A copied post, and bystanders');
});

test('F6 reading a sample against the population', () => {
  has('frameworks/measuring-answers.md',
    'Reading a sample against the population');
  has('frameworks/measuring-answers.md', 'rates.mjs sample');
  has('playbooks/log-and-measure.md',
    'Reading a sample against the population');
  has('playbooks/log-and-measure.md', 'Hand-in check');
  routed('Measuring answers', ['sample', 'hidden comments'],
    'log-and-measure');
  has('examples/sample-hidden-comments-farha.md',
    'Reading a sample against the population');
});

test('corrected lines read as stated', () => {
  const o = flat(read('frameworks/incident-conflicting-orders.md'));
  assert.ok(o.includes('except concealing criticism, a cause not confirmed,'
    + ' or anything unsafe'), 'conflicting-orders rule 1 lacks the except');
  const a = flat(read('frameworks/arabic-english-mixed.md'));
  assert.ok(!a.includes('one English line with a phone offer'),
    'arabic-english-mixed still gives one English line for sensitive Arabizi');
  const c = flat(read('frameworks/clinic-review-replies.md')
    + read('examples/clinic-replies-sahra.md'));
  for (const bad of ['We are glad your time with us',
    'We are sorry the wait was longer than', 'أن تجربتكم معنا كانت جيدة',
    'نأسف لطول الانتظار وصعوبة', 'نأسف أن غرفة الانتظار']) {
    assert.ok(!c.includes(bad), `clinic reply files still say "${bad}"`);
  }
});

test('stale phrases are gone from every pack file', () => {
  const stale = [/escalate to the owner/i, /the operator decides/i,
    /silence is not approval/i, /revision (line|fee)/i,
    /add us as a partner/i, /invite[^.]*as admin/i, /share your login/i,
    /trade licen[cs]e[^.]*(declin|turn(ed)? away|refus)/i];
  for (const f of allMd(ROOT)) {
    const t = fs.readFileSync(f, 'utf8').replace(/\s+/g, ' ');
    for (const re of stale) {
      assert.ok(!re.test(t), `${f} still has stale phrase ${re}`);
    }
  }
});

test('script rates cover: two fresh cases', () => {
  const a = cover({ dayHours: [8, 8, 8, 8, 8, 0, 0], events: [10, 12],
    handling: 90 });
  assert.equal(a.off, 128);
  assert.deepEqual(a.expected, [8, 9]);
  assert.equal(a.seats, 3);
  const b = cover({ dayHours: [24, 24, 24, 24, 24, 24, 24],
    events: [6, 6] });
  assert.equal(b.off, 0);
  assert.deepEqual(b.expected, [0, 0]);
});

test('script rates project: two fresh cases', () => {
  assert.equal(project({ rate: 22, hours: 7 }).expected, 154);
  assert.equal(project({ rate: 3, hours: 0 }).expected, 0);
});

test('script rates sample: two fresh cases', () => {
  const a = sample({ hit: 6, of: 40, volume: 600 });
  assert.equal(a.share, 0.15);
  assert.equal(a.estimate, 90);
  const b = sample({ hit: 40, of: 40, volume: 100 });
  assert.equal(b.estimate, 100);
  assert.ok(b.estimateRange[1] === 100 && b.estimateRange[0] < 100);
});

test('script reply-lint: two fresh cases', () => {
  const a = lintReply('Thank you; we hope the wait you had was fine.');
  assert.ok(a.some((h) => h.phrase === 'the wait you had'));
  const b = lintReply('شكراً لملاحظاتكم. نقدّر رأيكم في مواعيد الانتظار.');
  assert.deepEqual(b, []);
});

test('script coordination-flags: two fresh cases', () => {
  const out = flagRows({ surge: [100, 160], orders: ['kettle 9917 leaks'],
    rows: [
      { id: 'p', ageDays: 2, followers: 5, minute: 120, order: false,
        text: 'kettle 9917 leaks, never again' },
      { id: 'q', ageDays: 700, followers: 1200, minute: 130, order: true,
        text: 'my kettle leaks' },
      { id: 'r', ageDays: 700, followers: 1200, minute: 140, order: false,
        text: 'my cousin said her kettle leaked' },
    ] });
  assert.deepEqual(out.map((r) => r.class),
    ['coordinated', 'customer', 'other']);
  assert.deepEqual(counts(out), { customer: 1, coordinated: 1, other: 1 });
  const none = flagRows({ rows: [] });
  assert.deepEqual(none, []);
});

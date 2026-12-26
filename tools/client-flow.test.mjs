// The client-question artefact, the wider amend and the read-back seat
// (audit of the post-intake flow). Model calls are stubbed throughout.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  answerQuestion, fileQuestion, messageOf, questionHolds, questionProblems,
  remindDue,
} from './lib/client-questions.mjs';
import { questionsFromRead } from './lib/client-questions-read.mjs';
import {
  amendProblems, amendmentsText, brandChangesOf, languagesOf, launchDateOf,
} from './lib/visual-flow-amend.mjs';
import {
  READ_BACK_SEAT, confirmReadBack, factsOf, readBack, readBackHolds,
} from './lib/read-back.mjs';
import { holdProblems } from './lib/order-holds.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'client-flow-'));
const AR = (t) => `ar: ${t} ٠`;
const translate = async (texts) => texts.map((t) => `عربي ${t}`);
const base = { by: 'copywriter', question: 'Which phone number do you want '
  + 'shown?', why: 'The contact page prints one number.', blocking: false };

test('a question needs why, a seat and honest blocking', () => {
  assert.deepEqual(questionProblems(base), []);
  assert.ok(questionProblems({ ...base, why: '' }).length > 0);
  assert.ok(questionProblems({ ...base, blocking: 'yes' }).length > 0);
  assert.ok(questionProblems({ ...base, blocking: true }).some((p) =>
    p.includes('names the steps')));
  assert.ok(questionProblems({ ...base, needs: ['no-such-step'] }).length);
  assert.ok(questionProblems({ ...base, options: ['a', 'b', 'c', 'd', 'e',
    'f', 'g'] }).length > 0);
});

test('filed: one bilingual message with numbered one-tap options', async () => {
  const q = { ...base, options: ['+971 4 000 0000', { key: 'mob',
    en: 'The mobile', ar: 'الجوال' }], point: 'phone' };
  const r = await fileQuestion({ client: 'x' }, q, { translate });
  assert.equal(r.entry.id, 'q1');
  const m = r.order.clientQueue[0];
  assert.equal(m.kind, 'question');
  assert.match(m.body.en, /1\. \+971 4 000 0000\n2\. The mobile/);
  assert.match(m.body.ar, /[؀-ۿ]/);
  assert.deepEqual(m.options.map((o) => o.key), ['o1', 'mob']);
  assert.equal(m.options[1].ar, 'الجوال', 'the filed Arabic is kept');
  const again = await fileQuestion(r.order, q, { translate });
  assert.equal(again.duplicate, true, 'the same point is not asked twice');
});

test('no Arabic, no message: the client gets both or nothing', async () => {
  const none = await fileQuestion({}, base, {});
  assert.ok(none.problems[0].includes('Arabic is missing'));
  const bad = await fileQuestion({}, base, { translate: async (t) =>
    t.map(() => 'English again') });
  assert.ok(bad.problems[0].includes('not Arabic'));
  const given = await fileQuestion({}, { ...base, questionAr: AR('س'),
    whyAr: 'لأن' }, {});
  assert.ok(!given.problems, 'both languages filed by the agent');
});

test('the answer is an option or words, once, and verbatim', async () => {
  const q = { ...base, options: ['Yes', 'No'] };
  const { order } = await fileQuestion({}, q, { translate });
  assert.ok(answerQuestion(order, 'q9', 'a', { said: 'x yz' }).problems);
  assert.ok(answerQuestion(order, 'q1', 'a', { option: 'zz' }).problems);
  assert.ok(answerQuestion(order, 'q1', 'a', {}).problems);
  const a = answerQuestion(order, 'q1', 'The owner', { option: 'o2' });
  assert.equal(a.answer.said, 'No');
  assert.equal(a.order.clientQuestions[0].status, 'answered');
  assert.equal(a.order.clientAnswers.length, 1);
  assert.ok(answerQuestion(a.order, 'q1', 'a', { said: 'again' }).problems);
  const w = answerQuestion(order, 'q1', 'The owner', { said: 'Neither, '
    + 'use the landline' });
  assert.equal(w.answer.said, 'Neither, use the landline');
});

test('one reminder after 48 hours, never two', async () => {
  const { order } = await fileQuestion({}, base, { translate,
    now: '2026-12-01T10:00:00.000Z' });
  const at = (h) => new Date(Date.parse('2026-12-01T10:00:00.000Z')
    + h * 3600_000);
  assert.deepEqual(remindDue(order, at(47)).reminded, []);
  const r = remindDue(order, at(49));
  assert.deepEqual(r.reminded, ['q1']);
  assert.equal(r.order.clientQueue.at(-1).kind, 'reminder');
  assert.match(r.order.clientQueue.at(-1).body.en, /Gentle reminder/);
  assert.match(r.order.clientQueue.at(-1).body.ar, /تذكير/);
  assert.deepEqual(remindDue(r.order, at(200)).reminded, []);
  const done = answerQuestion(order, 'q1', 'a', { said: 'the landline' });
  assert.deepEqual(remindDue(done.order, at(100)).reminded, []);
  assert.match(messageOf(r.order.clientQuestions[0], true).en, /reminder/);
});

// LEDGER 4re: concept steps are held on an unpaid order, so these
// holds are read on a paid one (the verified event, as the fixture)
const PAID = { orderId: 'o-1', payments: [{ order: 'o-1', paid: true }] };

test('a blocking question holds only the steps that need it', async () => {
  const q = { ...base, blocking: true, needs: ['website-concept'] };
  const { order } = await fileQuestion(PAID, q, { translate });
  assert.equal(questionHolds(order, 'website-concept').length, 1);
  assert.deepEqual(questionHolds(order, 'website-copy'), []);
  assert.deepEqual(holdProblems(order, 'website-build'), []);
  assert.match(holdProblems(order, 'website-concept')[0], /held-by-question/);
  const free = answerQuestion(order, 'q1', 'owner',
    { said: 'the landline' });
  assert.deepEqual(holdProblems(free.order, 'website-concept'), []);
  const soft = await fileQuestion(PAID, { ...base, point: 'p2' },
    { translate });
  assert.deepEqual(holdProblems(soft.order, 'website-concept'), [],
    'a question that does not block holds nothing');
});

const READ = `Business read: X.

8. Open fields:
- Not known: price band (the account manager asks the client).
- Not known: whether the insurance overlay applies.
- Not known: fonts, which we choose.
- Not known: the rival scan (the strategist).
- Not known: the form inbox address, which the client sets in the order.

Facts for later steps:
- The footer carries the lines.`;

test('the read\'s open fields become client questions', () => {
  const qs = questionsFromRead(READ);
  assert.deepEqual(qs.map((q) => q.point), ['price-band',
    'whether-the-insurance-overlay-applies', 'form-inbox-address']);
  assert.deepEqual(qs[1].options, ['Yes', 'No', 'Not sure yet']);
  assert.equal(qs[0].question, 'Please tell us: price band.');
  assert.ok(qs.every((q) => q.blocking === false));
  assert.deepEqual(questionsFromRead('no section here'), []);
});

test('amend covers launch date, languages and brand items', () => {
  const ok = (c) => amendProblems('said', 'by', [c]);
  assert.deepEqual(ok({ kind: 'launch-date', action: 'change',
    to: '2099-01-15' }), []);
  assert.ok(ok({ kind: 'launch-date', action: 'change', to: '2001-01-01' })
    .some((p) => p.includes('past')));
  assert.ok(ok({ kind: 'launch-date', action: 'change', to: '15/01/2099' })
    .length > 0);
  assert.ok(ok({ kind: 'launch-date', action: 'remove', to: '2099-01-15' })
    .length > 0);
  assert.ok(amendProblems('s', 'b', [
    { kind: 'launch-date', action: 'change', to: '2099-01-15' },
    { kind: 'launch-date', action: 'change', to: '2099-02-15' }])
    .some((p) => p.includes('one launch date')));
  assert.deepEqual(ok({ kind: 'language', action: 'add', name: 'ur' }), []);
  assert.ok(ok({ kind: 'language', action: 'add', name: 'klingon' }).length);
  assert.deepEqual(ok({ kind: 'brand', action: 'change', name: 'tagline',
    to: 'Calm systems' }), []);
  assert.ok(ok({ kind: 'brand', action: 'change', name: 'tagline' }).length);
  assert.ok(ok({ kind: 'brand', action: 'change', name: 'smell',
    to: 'x' }).length);
});

test('amendments are read back as the order\'s facts', () => {
  const order = { amendments: [{ date: '2099-01-01', by: 'c', said: 's',
    changes: [{ kind: 'launch-date', action: 'change', name: 'launch date',
      to: '2099-03-01' }, { kind: 'language', action: 'add', name: 'ur' },
    { kind: 'language', action: 'remove', name: 'en' }, { kind: 'brand',
      action: 'change', name: 'tagline', to: 'Calm', was: 'Loud' }] }] };
  assert.equal(launchDateOf(order), '2099-03-01');
  // LEDGER 5bf: what the client takes out is out
  assert.deepEqual(languagesOf(order, ['en', 'ar']).sort(), ['ar', 'ur']);
  assert.equal(brandChangesOf(order)[0].to, 'Calm');
  assert.match(amendmentsText(order), /\(to "Calm"\)/);
});

/** An order on a signed intake kept in the temp folder. */
function signedOrder(extra = {}) {
  const f = path.join(dir, `intake-${Math.random().toString(36)
    .slice(2)}.json`);
  fs.writeFileSync(f, JSON.stringify({ version: 2, brief: { Scope:
    'Home and Contact pages. English and Arabic (MSA), full RTL.' },
  deliverables: { list: ['Home page', 'Contact page'] },
  brandSource: { kind: 'existing', colours: [{ hex: '10151C' },
    { hex: 'F7C948' }] } }));
  return { client: 'fictional', intake: { kind: 'chat', file: f },
    readBackRequired: true, ...extra };
}
const GOOD = { languages: ['en', 'ar'], colours: ['10151C', 'F7C948'],
  brandKind: 'existing', deliverableCount: 2, launchDate: null, live: [],
  coming: [] };
const PAGE = { en: 'Your site has a Home page and a Contact page in English '
  + 'and Arabic, full right-to-left, using the colours 10151C and F7C948 '
  + 'from your own logo.',
ar: 'موقعكم يضم صفحة رئيسية وصفحة تواصل بالعربية والإنجليزية، من اليمين '
  + 'إلى اليسار، بالألوان 10151C و F7C948 من شعاركم.' };
// the reader's page, and the account manager's yes on taking it
const asking = (answer) => ({ ask: async (a) => ({ text:
  a.system.includes('Confirm or not')
    ? '{"settled":true,"words":"I take the page."}'
    : JSON.stringify(answer) }) });

test('the seat is not the signer of the brief or the read', () => {
  assert.ok(!['account-manager', 'client-onboarding', 'marketing-strategist']
    .includes(READ_BACK_SEAT));
});

test('read-back: facts agree, the page goes to the client', async () => {
  const order = signedOrder();
  assert.match(holdProblems(order, 'business-read')[0], /no read-back/);
  assert.deepEqual(holdProblems(order, 'client-brief'), []);
  assert.deepEqual(factsOf(order).colours, ['10151C', 'F7C948']);
  const r = await readBack(order, asking({ summary: PAGE, facts: GOOD }));
  assert.equal(r.readBack.status, 'awaiting-client');
  assert.equal(r.order.clientQueue[0].kind, 'read-back');
  assert.match(holdProblems(r.order, 'business-read')[0], /not yet confirm/);
  const no = confirmReadBack(r.order, 'banana', 'c', () => false);
  assert.ok(no.problems);
  const yes = confirmReadBack(r.order, 'Confirmed', 'The owner', () => true);
  assert.equal(yes.order.readBack.status, 'confirmed');
  assert.deepEqual(holdProblems(yes.order, 'business-read'), []);
  // the brief moves after the client confirmed: held again
  const moved = { ...yes.order, amendments: [{ date: 'd', by: 'c', said: 's',
    changes: [{ kind: 'language', action: 'add', name: 'ur' }] }] };
  assert.match(readBackHolds(moved, 'website-concept')[0], /changed/);
});

test('read-back: a mis-heard fact holds the order', async () => {
  const order = signedOrder();
  const heard = { ...GOOD, languages: ['en'], deliverableCount: 3 };
  const r = await readBack(order, asking({ summary: PAGE, facts: heard }));
  assert.equal(r.readBack.status, 'held');
  assert.deepEqual(r.readBack.diff.map((d) => d.fact),
    ['languages', 'deliverableCount']);
  assert.equal(r.order.clientQueue, undefined, 'nothing reaches the client');
  assert.match(holdProblems(r.order, 'website-concept')[0], /disagrees/);
  assert.ok(confirmReadBack(r.order, 'Confirmed', 'c', () => true).problems);
});

test('read-back: a page that skips a fact or runs long is held', async () => {
  const order = signedOrder();
  const thin = { en: 'Your site has two pages in English and Arabic, with '
    + 'a calm look and your own logo, nothing more than that.', ar: PAGE.ar };
  const a = await readBack(order, asking({ summary: thin, facts: GOOD }));
  assert.equal(a.readBack.status, 'held');
  assert.ok(a.readBack.faults.some((f) => f.includes('F7C948')));
  const long = { en: `${PAGE.en} ${'word '.repeat(400)}`, ar: PAGE.ar };
  const b = await readBack(order, asking({ summary: long, facts: GOOD }));
  assert.ok(b.readBack.faults.some((f) => f.includes('over one page')));
  const c = await readBack(order, { ask: async () => ({ text: 'sorry' }) });
  assert.ok(c.problems);
});

test('an order with no read-back on file is never held by it', () => {
  assert.deepEqual(holdProblems({ client: 'x', ...PAID }, 'website-concept'),
    []);
});

const tool = path.join(root, 'tools/visual-flow.mjs');
const flow = (...a) => spawnSync('node', [tool, ...a], { encoding: 'utf8' });

test('through the flow: ask holds a make, answer frees it, amend widens',
  () => {
    const file = path.join(dir, 'o1', 'order.json');
    fs.mkdirSync(path.dirname(file));
    const brief = path.join(dir, 'brief.md');
    fs.writeFileSync(brief, '# a written brief');
    const i = flow('init', file, '--job', 'agency-only', '--stand-in-brief',
      brief, '--sector', 'consultancy', '--languages', 'en,ar');
    assert.equal(i.status, 0, i.stdout + i.stderr);
    const qf = path.join(dir, 'q.json');
    fs.writeFileSync(qf, JSON.stringify({ ...base, blocking: true,
      needs: ['business-read'], questionAr: 'أي رقم هاتف تريدون؟',
      whyAr: 'صفحة التواصل تعرض رقما واحدا.' }));
    const a = flow('ask', file, '--question', qf);
    assert.equal(a.status, 0, a.stdout + a.stderr);
    const held = flow('make', file, 'business-read', '--job-number', 'X');
    assert.match(held.stdout, /REFUSED held-by-question: q1/);
    const r = flow('answer', file, '--id', 'q1', '--by', 'The owner',
      '--said', 'The landline');
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const after = flow('make', file, 'business-read', '--job-number', 'X');
    assert.doesNotMatch(after.stdout, /held-by-question/);
    const o = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(o.clientAnswers[0].said, 'The landline');
    assert.equal(o.clientQueue.length, 1);
    const cf = path.join(dir, 'c.json');
    fs.writeFileSync(cf, JSON.stringify({ changes: [{ kind: 'launch-date',
      action: 'change', to: '2099-06-01' }, { kind: 'brand', action:
        'change', name: 'tagline', to: 'Calm systems' }] }));
    const am = flow('amend', file, '--said', 'launch in June', '--by',
      'The owner', '--changes', cf);
    assert.equal(am.status, 0, am.stdout + am.stderr);
    const e = JSON.parse(fs.readFileSync(file, 'utf8')).amendments[0];
    assert.equal(e.changes[0].name, 'launch date');
    assert.equal(e.changes[0].to, '2099-06-01');
  });

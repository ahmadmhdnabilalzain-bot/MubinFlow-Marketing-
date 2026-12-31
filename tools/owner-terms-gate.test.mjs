// The owner-terms gate (4gl, 4qq/4qy, 4ru, 4qt, 4rq, 4sv/4pu): the six
// lines of real seat drafts that broke a term are planted faults; clean
// drafts in English and Arabic pass.
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ownerTermsFaults, refusalOf, linesOf,
} from './lib/owner-terms-gate.mjs';

const idsOf = (t) => ownerTermsFaults(t).map((f) => f.id);

// each: [term id, a line of a real draft that broke it]
const REAL = [
  ['4gl', 'We publish to your Al Waha Dates account only after you approve'
    + ' the posts in the app, so nothing goes live before then.'],
  ['4qq/4qy', 'On a second package, I will check with the team and come'
    + ' back to you with a clear answer.'],
  ['4pu', 'مبين فلو - للتسويق'],
  ['4qt', 'Hosting: I will confirm in writing what your order includes and'
    + ' what hosting would cost, before anything is decided.'],
  ['4ru', 'VAT: UAE VAT is 5%. The tax invoice for your order shows the VAT'
    + ' amount, and I will send you a copy.'],
  ['4rq', 'A new layout is a separate change request. I will send you a'
    + ' quote and timeline, and no work will start until you approve them.'],
];

test('each real draft line is refused with its term id and the line', () => {
  for (const [id, line] of REAL) {
    const f = ownerTermsFaults(line);
    assert.ok(f.some((x) => x.id === id), `${id} not caught in: ${line}`);
    assert.ok(f.every((x) => x.line.length > 0 && line.includes(x.line)));
    assert.match(refusalOf(line), new RegExp(id.replace('/', '\\/')));
  }
});

test('Arabic and English forms of each term are caught', () => {
  const more = [
    ['4gl', 'Once you approve, we can arrange the posting for you.'],
    ['4gl', 'سننشر المنشورات على حسابكم بعد الموافقة.'],
    ['4qq/4qy', 'We can give you a discount on the second package.'],
    ['4qq/4qy', 'The second package is AED 2,000 for six posts.'],
    ['4qq/4qy', 'أما بشأن الباقة الثانية، فسأراجع الأمر مع الفريق وأوافيكم.'],
    ['4ru', 'ضريبة القيمة المضافة: النسبة في الإمارات 5%.'],
    ['4qq/4qy', 'We have no discount figure to quote today.'],
    ['4qq/4qy', 'Your account manager will confirm what is possible.'],
    ['4ru', 'The invoice carries the VAT line.'],
    ['4qt', 'We can host the site and set up your hosting plan.'],
    ['4qt', 'سأوافيكم بتكلفة الاستضافة قبل اتخاذ أي قرار.'],
    ['4rq', 'A third round costs an extra fee.'],
    ['4rq', 'يمكننا تقديم عرض سعر لهذه الجولة.'],
    ['4sv', 'Kind regards, MubinFlow'],
    ['4sv', 'The team at Mubinflow - Marketing'],
    ['4pu', 'مع تحيات فريق موبين فلو.'],
    ['4kl', 'Our AI tools will write the captions for you.'],
  ];
  for (const [id, line] of more) {
    assert.ok(idsOf(line).includes(id), `${id}: ${line}`);
  }
});

const CLEAN_EN_SOCIAL = `Dear Maryam,

We will make one change to each of the three posts you named. The agency
does not post: you receive the finished posts as a zip and publish them
yourself. We offer no discount and quote no price. Please open the preview
link when you have a moment; 48 hours of silence approves the posts.

Kind regards,
Account Manager
MubinFlow - Marketing`;

const CLEAN_EN_WEB = `Dear Khalid,

There is no deadline for approval, and silence never approves the site.
We will change the phone number and the sales manager's name on every
page, free of charge. We do not host sites or sell hosting: you receive
the site as a zip with plain steps for your own host. No VAT is charged.
Both revision rounds are used, so there is no third set; tell us what is
wrong and we will adjust the one concept.

Kind regards,
MubinFlow - Marketing`;

const CLEAN_AR = `السيدة مريم المحترمة،

نحن لا ننشر نيابةً عنكم؛ تستلمون المنشورات في ملف مضغوط وتنشرونها بأنفسكم.
لا نقدّم خصمًا ولا نذكر سعرًا. لا نستضيف المواقع ولا نبيع الاستضافة.
مع خالص التحية،
MubinFlow - Marketing`;

test('clean drafts in English and Arabic pass', () => {
  for (const t of [CLEAN_EN_SOCIAL, CLEAN_EN_WEB, CLEAN_AR]) {
    assert.deepEqual(ownerTermsFaults(t), [], t.slice(0, 40));
    assert.equal(refusalOf(t), null);
  }
});

test('a negated line is not refused; the same line without it is', () => {
  assert.deepEqual(idsOf('We do not post for clients.'), []);
  assert.deepEqual(idsOf('We never host a site.'), []);
  assert.deepEqual(idsOf('No VAT is charged on any order.'), []);
  assert.ok(idsOf('We post for clients.').includes('4gl'));
});

test('a planted fault inside a clean draft is found by its line', () => {
  const bad = CLEAN_EN_WEB.replace('No VAT is charged.',
    'VAT at 5% is added.');
  const f = ownerTermsFaults(bad);
  assert.deepEqual(f.map((x) => x.id), ['4ru']);
  assert.equal(f[0].line, 'VAT at 5% is added.');
});

test('lines are split at a sentence end', () => {
  assert.deepEqual(linesOf('One. Two!\n\nThree'), ['One.', 'Two!', 'Three']);
});

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { draftRefusal, showDraft } from './claude-seat.mjs';

test('the seat refuses a reply that breaks a term, and only a reply', () => {
  assert.match(draftRefusal('reply', REAL[0][1]), /4gl/);
  assert.equal(draftRefusal('reply', CLEAN_EN_SOCIAL), null);
  assert.equal(draftRefusal('logo-making', REAL[0][1]), null);
});

test('a refused draft is never written to the out file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
  const a = { work: 'reply', out: path.join(dir, 'o.md') };
  fs.writeFileSync(a.out, 'old');
  assert.throws(() => showDraft(a, REAL[4][1]), /4ru/);
  assert.ok(!fs.existsSync(a.out));
  assert.match(fs.readFileSync(`${a.out}.refused.txt`, 'utf8'), /4ru/);
  showDraft(a, CLEAN_EN_WEB);
  assert.equal(fs.readFileSync(a.out, 'utf8'), CLEAN_EN_WEB);
});

import {
  gateClientText, clientTextFaults, OwnerTermsRefusal, visibleText,
} from './lib/owner-terms-gate.mjs';

// lines of live drafts the gate or the tables missed or caught: each
// becomes a planted line (every live miss so far)
const LIVE = [
  ['4gl', 'Once you have approved them, we can post them to your Instagram'
    + ' account.'],
  ['4gl', 'Once you approve, we can arrange the posting for you.'],
  ['4qq/4qy', 'On a second package: we will confirm with the team and come'
    + ' back to you with any offer.'],
  ['4qq/4qy', 'For a second package, we have no discount figure to quote'
    + ' today.'],
  ['4qq/4qy', 'Your account manager will write to you separately to confirm'
    + ' what is possible.'],
  ['4sv', 'Account Manager, MubinFlow'],
  ['4rq', 'If you would like it, I will send a quote and timeline for your'
    + ' approval before we start.'],
  ['4ru', 'On VAT: [VAT amount and rate, as shown on your invoice].'],
  ['4qt', 'On hosting: [confirm yes or no, with terms and cost].'],
];

test('every live miss is a planted line, refused at the reply exit', () => {
  for (const [id, line] of LIVE) {
    assert.ok(idsOf(line).includes(id), `${id}: ${line}`);
    assert.throws(() => gateClientText(line, 'reply'),
      (e) => e instanceof OwnerTermsRefusal && e.faults.some((f) =>
        f.id === id && f.line.length > 0));
  }
});

test('gateClientText returns a clean text and names the place', () => {
  assert.equal(gateClientText(CLEAN_EN_WEB, 'brief'), CLEAN_EN_WEB);
  assert.equal(gateClientText(CLEAN_AR, 'mail'), CLEAN_AR);
  assert.throws(() => gateClientText('We post for you.', 'mail'),
    /refused this mail: 4gl/);
  assert.throws(() => gateClientText('x', 'elsewhere'), /no such place/);
});

test('post copy and page text are the client voice: brand terms only', () => {
  const own = 'Our prices include 5% VAT. We offer hosting and a discount.';
  assert.deepEqual(clientTextFaults(own, 'post-copy'), []);
  assert.deepEqual(clientTextFaults(`<p>${own}</p>`, 'page-text'), []);
  const html = '<style>.a{}</style><p>Built by MubinFlow</p>';
  assert.ok(visibleText(html).includes('Built by MubinFlow'));
  assert.ok(!visibleText(html).includes('.a{}'));
  assert.deepEqual(clientTextFaults(html, 'page-text')
    .map((f) => f.id), ['4sv']);
  assert.deepEqual(clientTextFaults('مبين فلو', 'post-copy')
    .map((f) => f.id), ['4pu']);
});

test('the scheduling service posts, so 4gl does not bind its mail', () => {
  const line = 'We post your approved posts at the times you chose.';
  assert.throws(() => gateClientText(line, 'mail'), /4gl/);
  assert.equal(gateClientText(line, 'mail:scheduling'), line);
  assert.throws(() => gateClientText('We offer a discount.',
    'mail:scheduling'), /4qq/);
});

import { termFaults } from './lib/website-build-maker.mjs';

test('a built page that names the brand wrongly is refused', () => {
  assert.deepEqual(termFaults('<footer>Made with MubinFlow</footer>')
    .length, 1);
  assert.deepEqual(termFaults('<footer>Made with MubinFlow - Marketing'
    + '</footer>'), []);
});

import { register } from 'tsx/esm/api';

register();
const TXT = await import(new URL(
  '../packages/worker-service/src/schedule-order-texts.ts',
  import.meta.url).href);
const NOTIFY = await import(new URL('../packages/notify/src/words.ts',
  import.meta.url).href);

// order mail bodies: each text the order mail is built from keeps the
// terms; the TypeScript senders cannot call the gate, so this scan is
// the check that a sent text is one the gate would pass
test('the order mail texts keep the owner terms, in both languages', () => {
  const post = { en: 'your post for 4 Jan 2027 on Instagram',
    ar: 'your post for 4 Jan 2027 on Instagram' };
  const words = [TXT.linkAccounts(['Instagram', 'Facebook']),
    TXT.payFirst(), TXT.calendarReady(6, '2027-01-03'),
    TXT.posted('2027-01-04', 'instagram'),
    TXT.held(post, 'it did not pass our checks'),
    TXT.postYourself(post), TXT.slotMoved(post, '2027-01-05 10:00'),
    TXT.partly(post, 'instagram', 'facebook'),
    TXT.campaignAsk(50, 5), TXT.campaignNear(150, 250),
    TXT.campaignStopped(250),
    TXT.report({ from: '2027-01-01', to: '2027-01-31' },
      { reach: 900, engagements: 40, posts: 6, reachChange: 12 })];
  for (const w of words) {
    for (const t of [w.en, w.ar]) {
      assert.deepEqual(clientTextFaults(t, 'mail:scheduling'), [], t);
    }
  }
  for (const kind of NOTIFY.KINDS) {
    for (const lang of ['en', 'ar']) {
      const w = NOTIFY.notificationFor(kind, lang);
      assert.ok(w.title && w.body, `${kind} ${lang} has words`);
      assert.deepEqual(clientTextFaults(`${w.title}\n${w.body}`, 'mail'),
        [], `${kind} ${lang}`);
    }
  }
});

test('data and domains are not faults; a brand at a full stop is', () => {
  assert.deepEqual(idsOf('Faisal sends the price list by 2026-12-11.'), []);
  assert.deepEqual(idsOf('Open mubinflow.ae to sign in.'), []);
  assert.deepEqual(idsOf('Your site is live on MubinFlow.'), ['4sv']);
});

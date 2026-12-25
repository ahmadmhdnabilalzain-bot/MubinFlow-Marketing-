// Where enquiries arrive: the client's answer is used. A named e-mail
// address takes the forms' mail, a named WhatsApp number is the site's
// button, and no question asks for what code cannot give.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buttonFaults, enquiryWaysOf } from './lib/enquiry-ways.mjs';
import { inboxOf } from './lib/launch-print.mjs';

function orderWith(floor, list, more = {}) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ew-')),
    'intake.json');
  const values = Object.fromEntries(Object.entries(floor)
    .map(([k, value]) => [k, { value }]));
  fs.writeFileSync(file, JSON.stringify({ order: 'sample-co',
    signedBy: 'Owner', clientConfirmedAt: '2026-12-25T10:00:00+04:00',
    floor: values, deliverables: { list }, ...more }));
  return { client: 'sample-co', intake: { kind: 'chat', file } };
}

const FLOOR = { enquiryEmail: 'desk@sample.ae',
  enquiryWhatsapp: '+971557654321', callPhone: '+97141234567' };
const LINE = 'Enquiries go to desk@sample.ae; WhatsApp 055 765 4321; '
  + 'calls 04 123 4567';

test('each way is read from its own confirmed field', () => {
  const named = orderWith(FLOOR, ['A website', LINE]);
  assert.deepEqual(enquiryWaysOf(named), { email: 'desk@sample.ae',
    whatsapp: '971557654321', phone: '97141234567' });
  assert.equal(inboxOf(named, { SITE_FORM_INBOX: 'team@host.ae' }),
    'desk@sample.ae');
});

test('what the client did not confirm, or said none to, counts for '
  + 'nothing', () => {
  const nothing = { email: null, whatsapp: null, phone: null };
  const unseen = orderWith(FLOOR, ['A website']);
  assert.deepEqual(enquiryWaysOf(unseen), nothing);
  assert.equal(inboxOf(unseen, {}), null);
  const unsigned = orderWith(FLOOR, [LINE], { clientConfirmedAt: '' });
  assert.deepEqual(enquiryWaysOf(unsigned), nothing);
  assert.deepEqual(enquiryWaysOf(orderWith({ enquiryEmail: 'none',
    enquiryWhatsapp: 'none', callPhone: 'none' }, ['A website'])), nothing);
});

test('the named number must be the site\'s button, and the only one', () => {
  const n = '971501234567';
  const a = (to) => `<a href="https://wa.me/${to}">Message us</a>`;
  assert.deepEqual(buttonFaults(a(n), n), []);
  assert.deepEqual(buttonFaults('<p>No button</p>', null), []);
  assert.match(buttonFaults('<p>No button</p>', n).join(), /needs a button/);
  assert.match(buttonFaults(a(n) + a('971509999999'), n).join(),
    /not the number/);
});

const site = JSON.parse(fs.readFileSync('org/intake/website.json', 'utf8'));
const questions = site.stages.flatMap((s) => s.questions);
const said = (q) => q.en.join(' ');

test('4wf: no question offers 4K or asks what code cannot give', () => {
  for (const id of ['exports', 'tools']) {
    assert.equal(questions.find((q) => q.id === id), undefined, id);
  }
  for (const q of questions) {
    assert.doesNotMatch(said(q), /\bCRM\b|video file|\b4K\b|3840/i, q.id);
  }
});

test('the client is told where enquiries go with no address', () => {
  assert.match(said(questions.find((q) => q.id === 'enquiryEmail')),
    /Say none and they go to your account's e-mail/);
});

test('before payment, a shop\'s orders are said to be paid on delivery',
  () => {
    assert.match(said(questions.find((q) => q.id === 'action')),
      /Orders on a shop we build are paid on delivery/);
    const sample = fs.readFileSync(
      'packages/page-templates/src/copy-shop.ts', 'utf8');
    assert.doesNotMatch(sample, /Apple Pay|wallet|محفظة|بطاقات/);
  });

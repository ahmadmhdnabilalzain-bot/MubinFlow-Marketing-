// The phone, e-mail, address and hours a site shows: asked before
// payment, carried to the copywriter and the builder, and nothing shown
// that the client did not give.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { publicFaults, publicOf, publicNote }
  from './lib/public-details.mjs';
import { factsOf } from './lib/site-facts.mjs';
import { signedIntakeProblems } from './lib/intake-gate.mjs';
import { englishFaults, RULES } from './lib/site-copy-page.mjs';

const GIVEN = 'Call 04 123 4567 or hello@sample.ae. No office. '
  + 'Sunday to Thursday, 9 to 6.';

function orderWith(floor) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pd-')),
    'intake.json');
  fs.writeFileSync(file, JSON.stringify({ order: 'sample-co',
    signedBy: 'Owner', clientConfirmedAt: '2026-12-25T10:00:00+04:00',
    floor }));
  return { client: 'sample-co', names: ['Sample Co'],
    intake: { kind: 'chat', file } };
}

test('the answer reaches the facts the copywriter and builder read', () => {
  const order = orderWith({ publicDetails: { value: GIVEN },
    contact: { value: 'Mariam, 050 999 8888' } });
  assert.equal(publicOf(order), GIVEN);
  assert.equal(factsOf(order).publicDetails, GIVEN);
  assert.match(publicNote(GIVEN), /04 123 4567/);
  assert.match(RULES, /only as `publicDetails` gives them/);
});

test('what was given is shown in any spelling; nothing else is', () => {
  const ok = '<p>+971 4 123 4567</p><a href="tel:+97141234567">call</a>'
    + '<a href="mailto:Hello@sample.ae">write</a><svg><path d="M0 100 '
    + '200 300 400"/></svg>';
  assert.deepEqual(publicFaults(ok, GIVEN), []);
  for (const made of ['<p>info@sample.ae</p>', '<p>04 000 0000</p>',
    '<a href="tel:+971509998888">call</a>', 'Ring ٠٤ ٧٧٧ ٧٧٧٧']) {
    assert.equal(publicFaults(made, GIVEN).length, 1, made);
  }
  assert.equal(publicFaults('<p>04 123 4567</p>', 'not given').length, 1);
  assert.deepEqual(publicFaults('<p>Our bakery.</p>', 'not given'), []);
});

test('the named WhatsApp button stands; an unasked order is not judged',
  () => {
    const button = '<a href="https://wa.me/971501234567">Message</a>';
    assert.deepEqual(publicFaults(button, 'not given', '971501234567'), []);
    assert.deepEqual(publicFaults('<p>04 000 0000</p>', undefined), []);
  });

test('the copywriter\'s page is refused for a number not given', () => {
  const f = { publicDetails: 'not given', enquiries: 'email', live: [],
    products: [], client: 'Sample Co', languages: ['en'],
    concept: { headline: { en: 'Bread' } } };
  const faults = englishFaults('About', f)({ heading: 'About us',
    english: '# About us\nCall 04 123 4567.', ctaLabel: 'Ask',
    titleEn: 't', descriptionEn: 'd' });
  assert.match(faults.map((x) => x.fault).join(), /did not give/);
});

const web = JSON.parse(fs.readFileSync('org/intake/website.json', 'utf8'));

test('the website set asks it, and requires it, before payment', () => {
  const q = web.stages.flatMap((s) => s.questions)
    .find((x) => x.id === 'publicDetails');
  assert.equal(q.required, true);
  assert.match(q.en.join(' '), /phone number, e-mail, address and opening/);
});

test('the account\'s own phone or e-mail is never shown unless public', () => {
  const order = orderWith({ publicDetails: { value: 'not given' },
    contact: { value: 'Sample Co, +971501112222' },
    enquiries: { value: 'desk@account.example' } });
  const f = factsOf(order);
  for (const page of ['<a href="tel:+971501112222">call</a>',
    '<p>desk@account.example</p>']) {
    assert.equal(publicFaults(page, f.publicDetails).length, 1, page);
  }
});

test('an earlier intake without the answer is refused in plain words',
  () => {
    const s = { artifact: 'client-brief', service: 'website', floor: {} };
    assert.match(signedIntakeProblems(s).join('\n'),
      /public details are missing: .*the chat can ask for them/);
  });

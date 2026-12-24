// website-copy holds every word of the contact form in both languages,
// promises no reply time, and a copy without them is refused.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  contactFormDraft, formEnglish, formFaults,
} from './lib/site-contact-form.mjs';

const facts = (privacy, pages = ['Home', 'Contact']) => ({ pages,
  legal: { privacy: { en: privacy } }, bans: [], forbidden: [], live: [],
  notLive: [], rivals: [] });
const TICK = 'You agree to that transfer when you tick the box.';
const seat = (ar) => async ({ task }) => JSON.stringify({ lines: JSON
  .parse(task.slice(task.indexOf('[{'), task.indexOf('}]') + 2))
  .map(({ id }) => ({ id, ar: ar(id) })) });
const ctx = (ar) => ({ seat: seat(ar),
  cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'form-')) });
const word = (id) => (id === 'consent' ? 'أوافق على المعالجة خارج الإمارات'
  : 'أرسلوا طلبكم');

test('the words follow the signed facts and name no time', async () => {
  const en = formEnglish(facts(TICK));
  assert.match(en.consent, /outside the UAE/);
  assert.doesNotMatch(formEnglish(facts('')).consent, /outside/);
  assert.equal(en.enquiry, 'Enquiry');
  assert.ok(en.question);
  assert.doesNotMatch(Object.values(en).join(' '),
    /inquir|within|hours?\b|days?\b|shortly|soon/i);
});

test('every word comes back in both languages', async () => {
  const f = facts(TICK);
  const draft = await contactFormDraft(ctx(word), f);
  const form = draft.build(draft.group.lines);
  assert.deepEqual(Object.keys(form), Object.keys(formEnglish(f)));
  assert.deepEqual(formFaults(f, { contactForm: form }), []);
});

test('a missing word or form is refused', () => {
  const f = facts(TICK);
  assert.match(formFaults(f, {})[0], /contact form has no words/);
  assert.deepEqual(formFaults(facts(TICK, ['Home']), {}), []);
});

test('an Arabic reply time is refused', async () => {
  await assert.rejects(contactFormDraft(ctx((id) => (id === 'success'
    ? 'نرد خلال يوم' : word(id))), facts(TICK)), /reply time/);
});

test('a line the gate would refuse goes back to our writer', async () => {
  const f = facts(TICK);
  let n = 0;
  const once = ctx((id) => word(n > 1 ? id : 'name'));
  const { seat: say } = once;
  once.seat = async (x) => { n += 1; return say(x); };
  const draft = await contactFormDraft(once, f);
  assert.equal(n, 2);
  assert.match(draft.group.lines.find((l) => l.id === 'consent').ar,
    /الإمارات/);
});

test('the words are the ones the website\'s contract asks for', () => {
  const src = fs.readFileSync(new URL('../packages/contract/src/'
    + 'marketing-art-website-copy.ts', import.meta.url), 'utf8');
  const keys = [...src.match(/ContactForm = z\.strictObject\(\{([^}]+)\}/)[1]
    .matchAll(/(\w+): Line/g)].map((m) => m[1]);
  // a product booked as a walkthrough, so every word is asked for (5bi)
  const booked = { ...facts(TICK),
    products: [{ name: 'A', label: 'Book a walkthrough' }] };
  assert.deepEqual(Object.keys(formEnglish(booked)).sort(), keys.sort());
});

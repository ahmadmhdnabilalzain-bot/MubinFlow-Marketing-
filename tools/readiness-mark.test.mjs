// LEDGER 5bk: no product of our site carries a readiness mark, in its
// brief, copy or built page. A record that updates as people work, or
// the go-live step of a set-up, is not a mark.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readinessFaults, markedPage } from './lib/readiness-mark.mjs';

const bad = (body) => readinessFaults(body).length;

test('5bk: planted marks fail', () => {
  for (const s of ['MubinFlow - Marketing (live)', 'Live', 'متاح',
    'Coming soon', 'MubinFlow - Legal (coming soon)', 'قريباً',
    'Three live products, one logo', 'MubinFlow - Projects is live',
    'Amendment 13: live; Book a walkthrough', 'Show a Live mark',
    'The marketing product live and linked to the client app',
    'Live · MubinFlow - Marketing']) {
    assert.equal(bad({ a: [s] }) > 0, true, s);
  }
  assert.equal(bad({ selfCheck: 'Code checked live products' }), 0);
  assert.equal(bad({ firstScreen: { liveMark: { en: 'Live' } } }), 1);
});

test('5bk: the other meanings of the word, and a ban, pass', () => {
  for (const s of ['MubinFlow - Projects: one live record that people share',
    'walkthrough, own copy, project set-up, team training, live.',
    'Is there any date you want the site live by?', 'We go live in May.',
    'No product carries a "live" or "coming soon" mark',
    'Any coming product, roadmap or coming mark is never shown',
    'Delivered to live sites']) {
    assert.equal(bad({ a: s }), 0, s);
  }
});

test('5bk: a built page shows no mark, whatever its markup', () => {
  const page = (x) => `<head><title>t</title></head><body>${x}</body>`;
  assert.equal(markedPage(page('<span class="st-live"><i></i>Live</span>'))
    .length, 1);
  assert.equal(markedPage(page('<p>Coming soon</p>')).length, 1);
  assert.deepEqual(markedPage(page('<p>One shared record.</p>'
    + '<script>const live = 1;</script>')), []);
});

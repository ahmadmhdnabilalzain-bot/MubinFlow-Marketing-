// The page plan, its button and the check of the built page follow the
// client's own answer to what a visitor should do, by a way it gave.
import test from 'node:test';
import assert from 'node:assert/strict';
import { waysOf } from './lib/contact-ways.mjs';
import { wayFaults } from './lib/main-way.mjs';
import { actionsOf, reachRow } from './lib/site-build/render.mjs';
import { callsOf, ctaRule } from './lib/site-cta.mjs';
import { actionOf } from './lib/site-rows.mjs';

const CLIENTS = {
  bakery: [{ action: 'Order a cake on WhatsApp',
    enquiryWhatsapp: '971557654321', callPhone: '97141234567' },
  'https://wa.me/971557654321', 'WhatsApp +971557654321'],
  clinic: [{ action: 'Call us to book',
    enquiryWhatsapp: '971557654321', callPhone: '97141234567' },
  'tel:+97141234567', 'phone +97141234567'],
  formOnly: [{ action: 'Request a quote' }, '/en/contact.html#contact',
    'the site\'s form'],
};
const site = (f) => ({ products: [], pages: ['Home', 'Contact'],
  languages: ['en', 'ar'], ...f });

/** The home page's buttons as the build writes them. */
function built(f) {
  const calls = callsOf('Home', f, { ctaLabel: 'Go' },
    { ctaLabelAr: 'ابدأ' });
  const contact = { key: 'contact', files: { en: 'en/contact.html' } };
  return actionsOf({ copy: { callsToAction: calls.map((c) => ({ ...c,
    destination: c.destination === '/contact' ? '/contact#form'
      : c.destination })) } }, 'en', { pages: [contact],
    formKey: 'contact' });
}

test('each client\'s action reaches the built page\'s link', () => {
  for (const [name, [given, href, way]] of Object.entries(CLIENTS)) {
    const f = site(given);
    assert.equal(actionOf('Home', f), `${f.action} (${way})`, name);
    assert.equal(actionOf('About', f), `${f.action} (${way})`, name);
    assert.ok(built(f).includes(`href="${href}"`), `${name}: ${built(f)}`);
    assert.ok(ctaRule('Home', f).includes(f.action), name);
  }
});

test('the contact and legal pages keep their own action', () => {
  const f = site(CLIENTS.bakery[0]);
  assert.equal(actionOf('Contact', f), 'Send the contact form');
  assert.equal(actionOf('Privacy', f), 'Read the text');
  assert.equal(ctaRule('Contact', f), '');
});

test('the specialist\'s check faults a button that leads elsewhere', () => {
  const page = (html) => [{ page: 'en/index.html', ways: waysOf(html) }];
  for (const [name, [given, href]] of Object.entries(CLIENTS)) {
    const wrong = page('<a href="/en/contact.html">Go</a>');
    const faults = wayFaults(wrong, given);
    if (name === 'formOnly') assert.deepEqual(faults, []);
    else {
      assert.equal(faults.length, 1, name);
      assert.deepEqual(wayFaults(page(`<a href="${href}">Go</a>`), given),
        []);
    }
  }
});

test('the numbers the client gave stand on every page', () => {
  const row = reachRow({ enquiryWhatsapp: '971557654321',
    callPhone: '97141234567' });
  assert.ok(row.includes('href="https://wa.me/971557654321"'), row);
  assert.ok(row.includes('href="tel:+97141234567"'), row);
  assert.equal(reachRow({}), '');
});

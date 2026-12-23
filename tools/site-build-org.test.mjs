// The Organization data of a built site carries the facts the order
// holds and no other (LEDGER 4tc, 4lc): accounts, the client's own icon,
// the contact page and the Emirates; no founder, no founding date.
import test from 'node:test';
import assert from 'node:assert/strict';
import { orgOf } from './lib/site-build/compose.mjs';

const ctx = { brand: 'Acme', origin: 'https://acme.example',
  languages: ['en', 'ar'], formKey: 'contact', icon: '/brand/mark.svg',
  social: [{ url: 'https://social.example/acme' }],
  pages: [{ key: 'contact', files: { en: 'en/contact.html' } }] };

test('what the order holds is told to search engines', () => {
  const org = orgOf(ctx);
  assert.equal(org.areaServed, 'AE');
  assert.equal(org.logo, '/icon-512.png');
  assert.deepEqual(org.sameAs, ['https://social.example/acme']);
  assert.equal(org.contactPoint.url,
    'https://acme.example/en/contact.html');
});

test('what the order does not hold is left out', () => {
  const org = orgOf({ brand: 'Acme', origin: ctx.origin,
    languages: ['en'], pages: [] });
  assert.deepEqual(Object.keys(org), ['name', 'areaServed']);
});

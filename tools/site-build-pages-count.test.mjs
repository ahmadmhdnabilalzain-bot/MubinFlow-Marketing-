// The site's own count: a number per event per day, events taken from
// the signed measurement plan, nothing about the visitor kept.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCounter, eventsOf, memoryStore } from
  '../packages/site-deploy/src/site-count.ts';

const plan = { body: { events: { list: [
  { event: 'contact_request_sent', parameters: ['product', 'language'] },
  { event: 'marketing_start_clicked', parameters: ['language'] },
] } } };
const VALUES = { language: ['en', 'ar'],
  product: ['insurance-brokers', 'marketing'] };
// 21:30 UTC is already the next day in the UAE
const NOW = Date.parse('2026-12-22T21:30:00Z');

const setup = () => {
  const store = memoryStore();
  const count = createCounter({ events: eventsOf(plan), values: VALUES,
    store, now: () => NOW });
  return { store, count };
};
const send = { event: 'contact_request_sent', sendId: 's-1',
  params: { product: 'insurance-brokers', language: 'en' } };

test('the events are the signed plan\'s, never a list of our own', () => {
  assert.deepEqual(Object.keys(eventsOf(plan)),
    ['contact_request_sent', 'marketing_start_clicked']);
  assert.throws(() => eventsOf({ body: {} }),
    /measurement-plan: no events/);
});

test('a send is one number on the UAE day', async () => {
  const { store, count } = setup();
  assert.deepEqual(await count(send), { counted: true });
  const key = '2026-12-23|contact_request_sent'
    + '|product=insurance-brokers|language=en';
  assert.deepEqual(store.totals(), { [key]: 1 });
});

test('a double send is counted once', async () => {
  const { store, count } = setup();
  await count(send);
  assert.deepEqual(await count(send), { counted: false, why: 'double' });
  assert.equal(Object.values(store.totals())[0], 1);
});

test('spam is left out and a test is marked TEST', async () => {
  const { store, count } = setup();
  assert.equal((await count({ ...send, spam: true })).why, 'spam');
  await count({ ...send, test: true });
  assert.deepEqual(Object.keys(store.totals()).map((k) => k.split('|')[0]),
    ['TEST 2026-12-23']);
});

test('anything the plan does not name is refused and not kept', async () => {
  const { store, count } = setup();
  const bad = [{ ...send, event: 'page_viewed' },
    { ...send, params: { ...send.params, email: 'a@b.ae' } },
    { ...send, params: { ...send.params, product: 'other' } },
    { ...send, params: { language: 'en' } }];
  for (const b of bad) assert.equal((await count(b)).why, 'refused');
  assert.deepEqual(store.totals(), {});
});

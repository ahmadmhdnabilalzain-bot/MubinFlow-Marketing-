// Every writer is told who buys and why the client is stronger (LEDGER
// 4zd): the social guides, the website facts and copy rules.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { guidesFor } from './lib/social-guides.mjs';
import { factsOf } from './lib/site-facts.mjs';
import { madeSiteOrder } from './lib/made-site.mjs';
import { RULES } from './lib/site-copy-page.mjs';

test('the social writer is told to write for the buyer', () => {
  const brief = { languages: ['en'],
    positioning: { buyer: {} } };
  assert.match(guidesFor(['kind post'], brief), /only lists features/);
  // the idea rules always stand (4zd); the filed-buyer line only with one
  assert.doesNotMatch(guidesFor(['kind post'], { languages: ['en'] }),
      /only lists features/);
});

test('the website copy seat is told to write for the buyer', () => {
  assert.match(RULES, /`positioning`, write for its buyer/);
});

test('the site is written from the positioning filed on its order',
  async () => {
    const { order } = await madeSiteOrder();
    const positioning = { brand: { buyer: { who: 'A shop owner' } } };
    const f = factsOf({ ...order, positioning });
    assert.equal(f.positioning.buyer.who, 'A shop owner');
  });

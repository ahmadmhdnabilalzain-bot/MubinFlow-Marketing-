// Every writer is told who buys and why the client is stronger (LEDGER
// 4zd): the social guides, the website facts and copy rules.
import { LIVE } from './lib/website-order.mjs';
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { guidesFor } from './lib/social-guides.mjs';
import { factsOf } from './lib/site-facts.mjs';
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

test('our own site is written from the filed positioning', () => {
  const order = JSON.parse(fs.readFileSync(new URL(
    `../${LIVE}/order.json`, import.meta.url), 'utf8'));
  const f = factsOf(order);
  assert.match(f.positioning.buyer.who, /UAE business/);
});

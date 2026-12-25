// The policy map lists only what we do (org/settled/README.md): we hire
// nobody and send no list e-mail for clients; no field prints as
// "undefined".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { build } from './gen-product-policy.mjs';

const root = new URL('..', import.meta.url).pathname;
const text = build(root).map(([, t]) => t).join('\n');
const disk = fs.readdirSync(new URL('../docs/standards', import.meta.url))
  .filter((f) => /^product-policy(-\d+)?\.md$/.test(f)).map((f) => fs
    .readFileSync(new URL(`../docs/standards/${f}`, import.meta.url),
      'utf8')).join('\n');

test('nothing prints as undefined', () => {
  for (const t of [text, disk]) assert.doesNotMatch(t, /\bundefined\b/);
});

test('no hiring and no list e-mail send is listed', () => {
  for (const t of [text, disk]) {
    assert.doesNotMatch(t, /hire-or-exit|Hire, engage/);
    assert.doesNotMatch(t, new RegExp('send-in-approved-flow|'
      + 'send-one-off-campaign|go-live-flow|send-above-release-gate|'
      + 'restart-sends-or-flows|use-new-segment-for-send|'
      + 'approved-message-flow'));
  }
});

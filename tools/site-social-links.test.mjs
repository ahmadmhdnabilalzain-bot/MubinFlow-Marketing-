// LEDGER 4yw: the owner's own site links every account of theirs in the
// client material, Facebook included, at the address filed there.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SOURCE } from '../docs/briefs/site-v3-client/source.js';

const ORDER = path.resolve(import.meta.dirname, '..',
  'jobs/mubinflow-ae-site/order.json');

test('4yw: the order files all five accounts as given', () => {
  const { socialLinks } = JSON.parse(fs.readFileSync(ORDER, 'utf8'));
  assert.deepEqual(socialLinks, SOURCE.social.map((s) => ({
    platform: s.id, url: s.url })));
  assert.equal(socialLinks.length, 5);
  assert.ok(socialLinks.some((s) => s.platform === 'facebook'));
});

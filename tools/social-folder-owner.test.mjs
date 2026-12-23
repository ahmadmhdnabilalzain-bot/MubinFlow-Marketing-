// Job folders are by client and order: two clients with the same order id
// both run, each in folders of their own, and old folders keep the name.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { socialSeams } = await import('./lib/social-order-seams.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');
const { standInPng } = await import('./lib/social-pictures.mjs');
const { keyNow } = await import('./lib/social-folder-owner.mjs');

test('one order id, two clients: each has folders of its own', async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'own-'));
  const jobsRoot = path.join(base, 'jobs');
  const post = (text) => ({ kind: 'post', platform: 'instagram',
    day: '2026-12-24', picture: 'Loaves on marble',
    caption: { en: text } });
  const seams = socialSeams({ arabicGate: standInArabic, base, jobsRoot,
    platform: 'instagram', job: (o) => `INT-social-${keyNow(o)}`,
    agents: { write: async (b) => [post(`${b.business} bakes.`)] },
    pictures: async () => ({ bytes: standInPng(), standIn: true }),
    briefOf: async (c) => ({ business: c, sector: 'bakery',
      goals: 'orders', tone: 'warm' }) });
  const AT = '2026-12-21T08:00:00Z';
  const first = await seams.makeSet('first', 'o1', 1, AT);
  assert.equal(first.ok, true, first.message);
  const briefs = () => fs.readFileSync(path.join(jobsRoot, 'o1', 'docs',
    'client-brief.json'), 'utf8');
  const was = briefs();
  const second = await seams.makeSet('second', 'o1', 1, AT);
  assert.equal(second.ok, true, second.message);
  assert.equal(briefs(), was);
  const own = JSON.parse(fs.readFileSync(path.join(jobsRoot,
    'second--o1', 'docs', 'client-brief.json'), 'utf8'));
  assert.equal(own.body.business, 'second');
  assert.ok(fs.existsSync(path.join(jobsRoot, 'internal',
    'INT-social-second--o1')));
  const again = await seams.makeSet('first', 'o1', 1, AT);
  assert.equal(again.ok, true, again.message);
});

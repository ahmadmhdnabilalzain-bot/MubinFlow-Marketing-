// Job folders are named by the order id alone: a second client with the
// same id is refused, never let into the first client's folder.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { socialSeams } = await import('./lib/social-order-seams.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');
const { standInPng } = await import('./lib/social-pictures.mjs');

test('one order id, two clients: the second shares no folder', async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'own-'));
  const jobsRoot = path.join(base, 'jobs');
  const post = (text) => ({ kind: 'post', platform: 'instagram',
    day: '2026-12-24', picture: 'Loaves on marble',
    caption: { en: text } });
  const seams = socialSeams({ arabicGate: standInArabic, base, jobsRoot,
    platform: 'instagram', job: (o) => `INT-social-${o}`,
    agents: { write: async (b) => [post(`${b.business} bakes.`)] },
    pictures: async () => ({ bytes: standInPng(), standIn: true }),
    briefOf: async (c) => ({ languages: ['en'], business: c, sector: 'bakery',
      goals: 'orders', tone: 'warm' }) });
  const AT = '2026-12-21T08:00:00Z';
  const first = await seams.makeSet('first', 'o1', 1, AT);
  assert.equal(first.ok, true, first.message);
  const briefs = () => fs.readFileSync(path.join(jobsRoot, 'o1', 'docs',
    'client-brief.json'), 'utf8');
  const was = briefs();
  await assert.rejects(async () => {
    const got = await seams.makeSet('second', 'o1', 1, AT);
    if (!got.ok) throw new Error(got.message);
  }, /another client/);
  assert.equal(briefs(), was);
  const again = await seams.makeSet('first', 'o1', 1, AT);
  assert.equal(again.ok, true, again.message);
});

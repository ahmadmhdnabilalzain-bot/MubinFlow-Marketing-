// The right passages (LEDGER 4zl): no list of links for a maker or a
// judge, no other craft's page where the call's guides are opened.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retrieve } from './lib/pool-retrieve.mjs';
import { actionsFor } from './lib/action-steps.mjs';
import { assemble } from './lib/model-door.mjs';

const QUERY = 'design the website with voice, video, amazon ads, noon ads, '
  + 'product photos, sound and music, a landing page for insurance brokers';
const OTHER = /ecommerce|amazon|noon|voice|sound|music|[-/]ads[-.]/;

const ask = (more) => retrieve({ services: ['social-content'],
  role: 'copywriter', limit: 40, maxChars: 200000,
  query: 'instagram reel hook caption sources website landing page', ...more });
const packs = (rows) => new Set(rows.map((r) => /^skills\/([\w-]+)\//
  .exec(r.path)?.[1]).filter(Boolean));

test('a making or judging call is sent no sources.md', () => {
  for (const kind of ['make', 'review', 'plan']) {
    const got = ask({ kind });
    assert.ok(got.length > 0, 'retrieval is not empty');
    assert.deepEqual(got.filter((r) => /sources\.md$/.test(r.path)), []);
  }
});

test('with guides opened, other crafts\' pages stay out', () => {
  const all = packs(ask({ kind: 'make' }));
  assert.ok(all.size > 1);
  const only = ask({ kind: 'make', opened: { actions: ['page-layout'],
    packs: new Set(['copywriter']) } });
  assert.ok(only.length > 0);
  const shared = ['copywriter', 'compliance', 'uae-market',
    'industry-playbooks', 'taste'];
  assert.deepEqual([...packs(only)].filter((p) => !shared.includes(p)), []);
});

// the whole door, as a website design call meets it
for (const step of ['website-design-draft', 'website-visuals-draft']) {
  test(`${step} is sent no advert or voice page`, () => {
    const at = { step, role: 'generation-specialist', stepKind: 'make',
      order: 'mubinflow-ae-site' };
    const { actions, step: byStep } = actionsFor([], at);
    const k = assemble(at.role, undefined, { step, service: 'website',
      query: QUERY, stepKind: 'make', order: at.order, byStep, actions,
      preBrief: true });
    const got = (k.passages ?? []).map((p) => p.path);
    assert.ok(k.pool.guides.opened.length > 0);
    assert.deepEqual(got.filter((p) => OTHER.test(p)), [], got.join(' '));
  });
}

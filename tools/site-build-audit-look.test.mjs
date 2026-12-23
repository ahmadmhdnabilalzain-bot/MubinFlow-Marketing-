// The design pass judges a redesign by the same rules as the first
// design: blocks made from what the order has on file stay allowed.
import assert from 'node:assert/strict';
import test from 'node:test';
import { designPass } from './lib/site-build/look.mjs';

const doc = { lead: [{ k: 'h1', t: 'About' }], sections: [[
  { k: 'h2', t: 'What customers found' }, { k: 'p', t: 'In their words.' }]] };
const page = { key: 'about', name: 'about', purpose: 'p', action: 'a',
  files: { en: 'en/about.html' }, doc: { en: doc, ar: doc } };
const both = (v) => ({ en: v, ar: v });
const filed = { prices: null, proof: [{ quote: both('It is clear.'),
  name: both('A client'), source: 'email', consentedOn: '2026-01-02' }] };
const NEXT = { hero: 'type', heroScreen: null, css: '',
  sections: [{ layout: 'proof', screen: null }] };

test('a redesign may place the filed proof', async () => {
  const state = { cost: 0, design: { systemJson: {} },
    ctx: { out: '.', plans: {} } };
  const deps = { cache: { read: () => ({}), write() {}, drop() {}, note() {} },
    ask: async ({ unit }) => ({ costUsd: 1, content: JSON.stringify(
      unit === 'design-pass' ? { faults: [{ page: 'about', say: 'quotes' }] }
        : NEXT) }) };
  const r = await designPass(state, { pages: [page], screenIds: [], filed,
    concept: {}, conceptText: 'x' }, { look: async () => [] }, deps,
  async () => new Map());
  assert.deepEqual(r.redone, ['about']);
  assert.equal(state.ctx.plans.about.sections[0].layout, 'proof');
});

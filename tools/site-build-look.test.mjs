// The design pass: only the faulted pages are designed again, and a new
// design that fails a gate is put back.
import assert from 'node:assert/strict';
import test from 'node:test';
import { designPass, lookedAt, lookFaults } from './lib/site-build/look.mjs';

const page = (key) => ({ key, name: key, purpose: 'p', action: 'a',
  files: { en: `en/${key}.html`, ar: `ar/${key}.html` },
  doc: { en: { lead: [{ k: 'h1', t: key }], sections: [] } } });
const c = { pages: [page('home'), page('about')], screenIds: [],
  concept: {}, conceptText: 'x' };
const NEW = { hero: 'type', heroScreen: null, sections: [], css: '' };

function run(after) {
  const state = { cost: 0, design: { systemJson: {} },
    ctx: { out: '.', plans: { home: { old: 1 }, about: { old: 2 } } } };
  const asked = [];
  const deps = { cache: { read: () => ({}), write: () => {}, drop: () => {} },
    ask: async ({ unit }) => {
      asked.push(unit);
      const json = unit === 'design-pass'
        ? { faults: [{ page: 'about', say: 'bigger' }] } : NEW;
      return { content: JSON.stringify(json), costUsd: 1 };
    } };
  return designPass(state, c, { look: async () => [] }, deps,
    async () => new Map([['x', after]])).then((r) => ({ r, state, asked }));
}

test('only the faulted page is designed again', async () => {
  const { r, state, asked } = await run([]);
  assert.deepEqual(asked, ['design-pass', 'page-about']);
  assert.deepEqual(r.redone, ['about']);
  assert.equal(r.kept, true);
  assert.deepEqual(state.ctx.plans.home, { old: 1 });
  assert.equal(state.ctx.plans.about.hero, 'type');
});

test('a redesign that fails a gate is put back', async () => {
  const { r, state } = await run(['overlap']);
  assert.equal(r.kept, false);
  assert.deepEqual(state.ctx.plans.about, { old: 2 });
});

test('it names real pages and is shown every English page', () => {
  assert.notDeepEqual(lookFaults({ faults: [{ page: 'x', say: 'y' }] },
    c.pages), []);
  assert.deepEqual(lookedAt(c.pages),
    ['en/home.html', 'en/about.html', 'ar/home.html']);
});

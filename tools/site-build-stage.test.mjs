// The first screen: refused while any signed word is missing, and each
// screen cut to its content so it can be read.
import test from 'node:test';
import assert from 'node:assert/strict';
import { stageFaults } from './lib/site-build/stage.mjs';
import { contentBox } from './lib/site-build/crop.mjs';

const both = (t) => ({ en: t, ar: t });
const group = { product: both('A'), live: both('Live'), note: both('Demo'),
  line: both('Line'), action: both('Go'), screens: ['a'], to: '/a' };

test('a first screen with every word in both languages passes', () => {
  assert.deepEqual(stageFaults({ groups: [group] }, ['en', 'ar']), []);
});

test('a missing Arabic word is refused by name, never filled in', () => {
  const faults = stageFaults({ groups: [{ ...group,
    note: { en: 'Demo' } }] }, ['en', 'ar']);
  assert.deepEqual(faults,
    ['website-copy home: firstScreen group 1 has no ar "note"']);
});

test('a screen with side margins is cut; a full one is kept', async () => {
  const at = 'docs/briefs/site-v3-client/screens/insurance-brokers';
  const cut = await contentBox(`${at}/company-fleet.webp`);
  assert.ok(cut.width < 2880 * 0.7 && cut.left > 2880 * 0.15);
  assert.ok(cut.top > 0, 'the header bar goes with the margins');
  assert.equal(await contentBox(`${at}/broker-home.webp`), null);
});

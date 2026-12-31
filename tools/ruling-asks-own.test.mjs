// The two asks a tool puts to the manager on its own, outside a talk's
// rule, go out as rulings with the work (5dp, 5dh).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { stillNo } from './lib/build-talk.mjs';
import { ruleAgain } from './lib/contact-talk.mjs';
import { deciding, workDecided } from './lib/ruling-model.mjs';

const orderFile = (t, order) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'asks-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const file = path.join(root, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  return { root, file };
};
const ruling = { by: 'managing-director', kind: 'ruling',
  text: 'Show the price.', at: '2026-12-25T09:00:00.000Z' };

test('the ruler\'s yes or no on a changed build is a ruling', async (t) => {
  const { root, file } = orderFile(t, { talks: [{ id: 'colour/1',
    channel: 'build-compare', to: 'web-developer', stands: false,
    ruler: 'managing-director', turns: [ruling] }] });
  const seen = [];
  const ask = async () => {
    seen.push({ deciding: deciding(), work: workDecided() });
    return { text: '{"settled":true,"words":"It does."}' };
  };
  await stillNo({ file, jobNumber: 'INT-asks', deps: { ask,
    jobsRoot: root } }, 'colour', { note: 'THE CHANGE' });
  assert.equal(seen[0].deciding, true);
  assert.match(JSON.stringify(seen[0].work), /THE CHANGE/);
});

test('a released finding is ruled again as a ruling', async (t) => {
  const at = '2026-12-25T10:00:00.000Z';
  const { file } = orderFile(t, { contactTalks: [{ id: 'contact-check:a',
    channel: 'contact-check', state: 'confirmed', stands: false,
    stopped: at, ruler: 'managing-director', asker: 'quality-reviewer',
    to: 'web-developer', turns: [ruling, { by: 'account-manager',
      kind: 'event', text: 'Released.', released: true, at }] }] });
  const seen = [];
  const say = async () => {
    seen.push({ deciding: deciding(), work: workDecided() });
    return '';
  };
  await assert.rejects(ruleAgain({ file, say, work: () => 'THE PAGES' }),
    /gave no ruling again/);
  assert.deepEqual(seen, [{ deciding: true, work: 'THE PAGES' }]);
});

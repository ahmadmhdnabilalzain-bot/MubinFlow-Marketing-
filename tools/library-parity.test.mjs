// LEDGER 4yk: rivals give a visual look only and are never followed; our
// website block library must equal or beat HorizonX's. The kinds still
// behind are on a list that only shrinks.
import { LIVE } from './lib/website-order.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { conceptSheet } from './lib/concept-sheet.mjs';
import { rivalNames, rivalsOf } from './lib/concept-rivals.mjs';
import { HOLDERS, ourCounts, parityFaults, theirCounts }
  from './lib/library-parity.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const open = () => read('org/library-parity.json').open;

test('4yk: each kind equals theirs or is on the shrinking list', () => {
  const theirs = theirCounts('.'), ours = ourCounts('.');
  assert.ok(theirs.template > 100 && theirs.section > 40);
  assert.deepEqual(parityFaults({ theirs, ours, open: open() }), []);
});

test('4yk: planted: a new gap, a fallen count and a stale row fail', () => {
  const theirs = { template: 10, section: 10 };
  const says = (ours, list) => parityFaults({ theirs, ours, open: list })
    .join('; ');
  assert.match(says({ section: 5 }, {}), /not listed/);
  assert.match(says({ section: 5 }, { section: { ours: 6 } }), /fell/);
  assert.match(says({ section: 7 }, { section: { ours: 6 } }), /raise/);
  assert.match(says({ section: 10 }, { section: { ours: 6 } }), /take it/);
  assert.match(says({ orb: 0 }, { orb: { ours: 0 } }), /only shrinks/);
});

test('4yk: the card sheet holds rivals to a look, and our bar higher',
  () => {
    const order = read(`${LIVE}/order.json`);
    const s = conceptSheet(order).text;
    assert.match(s, /general outlook only/);
    assert.match(s, /Do not follow them: our standard is far higher/);
    assert.match(s, /3D, motion graphics and advanced design/);
  });

test('4yj 4yk: our site studies the global leaders, never Odoo or Zoho',
  () => {
    const order = read(`${LIVE}/order.json`);
    const names = rivalsOf(order).rivals.map((r) => r.name);
    assert.ok(names.length >= 4, names.join());
    assert.doesNotMatch(rivalNames(order).join(), /odoo|zoho/i);
    assert.match(rivalNames(order).join(), /horizonx/);
  });

test('5ad: a holder takes the client\'s files and is no design', () => {
  const { blocks } = read('org/web-blocks.json');
  for (const id of HOLDERS) {
    const b = blocks.find((x) => x.id === id);
    assert.ok(b?.needs?.some((n) => n === 'picture' || n === 'video'), id);
    // no look of its own to choose: a path or a description only
    const types = Object.values(b.props.properties ?? b.props)
      .map((p) => p.type);
    assert.deepEqual([...new Set(types)], ['string'], id);
  }
  assert.equal(ourCounts('.').component, blocks.length - HOLDERS.length);
});

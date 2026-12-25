import test from 'node:test';
import assert from 'node:assert/strict';
import { letteringFaults, symbolFaults, SYMBOL_REASON }
  from './lib/lettering-craft.mjs';
import { one } from './lib/logo-routes.mjs';
import { outlineText } from '../packages/vector-kit/src/text.ts';

const FONT = 'noto-sans-bold';
const svg = (d) => `<svg viewBox="0 0 400 120"><path d="${d}"/></svg>`;
const typed = async (size) => svg((await outlineText(FONT, 'Rimal',
  size)).d);
const change = [{ letter: 'R', what: 'the leg runs under the i' }];
const rec = (o) => ({ name: 'Rimal', font: FONT, changes: change, ...o });
const faults = async (o) => (await letteringFaults(rec(o))).join(' | ');

test('5bd: a name merely typed in a font fails', async () => {
  for (const size of [100, 37]) {
    assert.match(await faults({ master: await typed(size) }),
      /merely typed/);
  }
});
test('5bd: live text is not a master', async () => {
  assert.match(await faults({ master: '<svg><text>Rimal</text></svg>' }),
    /live text/);
});
test('5bd: no drawn change named for this name fails', async () => {
  const master = svg('M0 0C1 1 2 2 3 3Z');
  assert.match(await faults({ master, changes: [] }), /no drawn change/);
  assert.match(await faults({ master, changes: [{ letter: 'x',
    what: 'longer' }] }), /no drawn change/);
});
test('5bd: redrawn outlines with a named change pass the gate', async () => {
  assert.equal(await faults({ master: svg('M0 0C1 1 2 2 3 3Z') }), '');
});
test('5be: a symbol drawn as code is refused with the reason', () => {
  for (const mark of [{ shapes: [{ d: 'M0 0h9v9z' }] }, 'M0 0h9v9z',
    '<svg><circle r="4"/></svg>']) {
    assert.deepEqual(symbolFaults(mark), [SYMBOL_REASON]);
    assert.ok(one({ mark }, 0).some((f) => f.includes(SYMBOL_REASON)));
  }
});
test('5be: a client file or a generated symbol is not code', () => {
  assert.deepEqual(symbolFaults({ clientFile: 'logo.svg',
    shapes: [{ d: 'M0 0z' }] }), []);
  assert.deepEqual(symbolFaults({ pictureRequest: 'req-1',
    shapes: [{ d: 'M0 0z' }] }), []);
});

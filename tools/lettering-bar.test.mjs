// The owner's bar for drawn lettering (5bd): a changed dot keeps the
// air the round one had; every dot changes or none does; the changes are
// wider than one swapped dot, and picked against the symbol.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import './lib/logo-tsx.mjs';
import { draw, options } from './lib/lettering-draw.mjs';
import { letteringFaults } from './lib/lettering-craft.mjs';
import { letterName } from './lib/lettering-pick.mjs';

const { pathOf, dataOf } = await import(new URL(
  '../packages/vector-kit/src/paper.ts', import.meta.url).href);

const partsOf = (d) => { const p = pathOf(d); return p.children ?? [p]; };
const round = (c) => c.curves.some((k) => !k.isStraight());
/** The small separate round parts: the dots of the unchanged name. */
const dots = (d, size) => partsOf(d).filter((c) => c.bounds.width < size
  && c.bounds.height < size && round(c));
const rec = (name, face, master) => ({ name, font: face,
  master: `<svg><path d="${master}"/></svg>`,
  changes: [{ letter: name[0], what: 'the dots are diamonds' }] });
/** `dot` of `d` swapped for a diamond of the same area, same centre. */
function swapped(d, ...which) {
  let out = pathOf(d);
  for (const c of which) {
    const b = c.bounds, x = b.center.x, y = b.center.y;
    const r = Math.sqrt(b.width * b.height / 2);
    out = out.subtract(pathOf(dataOf(c))).unite(pathOf(
      `M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`));
  }
  return dataOf(out);
}

test('a diamond that sits closer than the dot did is refused', async () => {
  const bare = draw('poppins', 'Mira', null).d;
  const bad = swapped(bare, ...dots(bare, 250));
  assert.match((await letteringFaults(rec('Mira', 'poppins', bad))).join(),
    /crowds/);
});

test('the drawn diamond keeps the air of the dot', async () => {
  for (const [face, name] of [['poppins', 'Mira'], ['arabic', 'بستان'],
    ['inter', 'Jiji']]) {
    const dot = options(face, name).find((o) => o.kind === 'dot');
    const made = draw(face, name, dot);
    assert.deepEqual(await letteringFaults(rec(name, face, made.d)), [],
      `${face} ${name}`);
  }
});

test('one dot changed beside round ones is refused', async () => {
  const bare = draw('arabic', 'بستان', null).d;
  const one = dots(bare, 250)[0];
  const faults = await letteringFaults(rec('بستان', 'arabic',
    swapped(bare, one)));
  assert.match(faults.join(), /every dot or none/);
});

test('the dot change is one choice and takes every dot', () => {
  const found = options('arabic', 'بستان').filter((o) => o.kind === 'dot');
  assert.equal(found.length, 1);
  const bare = draw('arabic', 'بستان', null).d;
  const made = draw('arabic', 'بستان', found[0]).d;
  assert.ok(dots(bare, 250).length >= 3);
  assert.equal(dots(made, 250).length, 0);
});

test('two capitals may share one stroke, both still read', async () => {
  const share = options('inter', 'NEMA').find((o) => o.kind === 'stem');
  assert.ok(share, 'NE offers one stroke');
  const made = draw('inter', 'NEMA', share);
  assert.ok(pathOf(made.d).bounds.width
    < pathOf(draw('inter', 'NEMA', null).d).bounds.width);
  assert.deepEqual(await letteringFaults({ name: 'NEMA', font: 'inter',
    master: made.svg, changes: [share] }), []);
});

test('a stroke is never shared where a letter would be lost', () => {
  for (const name of ['Allen', 'Anna', 'Hill']) {
    assert.ok(!options('inter', name).some((o) => o.kind === 'stem'), name);
  }
});

const LEAF = 'M0 50C20 0 80 0 100 50C80 100 20 100 0 50Z';

test('a round counter can echo the symbol', async () => {
  assert.ok(!options('poppins', 'Noma').some((o) => o.kind === 'counter'));
  const echo = options('poppins', 'Noma', { symbol: LEAF })
    .find((o) => o.kind === 'counter');
  assert.ok(echo);
  const made = draw('poppins', 'Noma', echo);
  assert.notEqual(made.d, draw('poppins', 'Noma', null).d);
  assert.deepEqual(await letteringFaults({ name: 'Noma', font: 'poppins',
    master: made.svg, changes: [echo] }), []);
});

test('the pick and the judge are given the symbol', async () => {
  const seen = {};
  await letterName({ name: 'Noma', face: 'poppins', symbol: LEAF,
    ask: async (task) => { seen.task = task;
      const id = /^(counter-\d+):/m.exec(task)[1];
      return JSON.stringify({ choice: id, why: 'it repeats the leaf' }); },
    judge: async (q) => {
      seen.judged = q;
      return { ok: true, reasons: ['it reads at once'] };
    } });
  assert.match(seen.task, /beside the symbol/);
  assert.equal(seen.judged.symbol, LEAF);
});

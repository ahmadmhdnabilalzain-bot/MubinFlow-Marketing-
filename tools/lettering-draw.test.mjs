// The lettering road (LEDGER 5bd): code draws the route's own face with
// one change that belongs to the name; the gate refuses anything typed.
import { SEAT_YES } from './lib/seat-yes.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import './lib/logo-tsx.mjs';
import { FACES, draw, options } from './lib/lettering-draw.mjs';
import { letterName } from './lib/lettering-pick.mjs';
import { letteringFaults } from './lib/lettering-craft.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const AR = 'مقهى زيتون';
const rec = (name, face, change, made = draw(face, name, change)) => ({
  name, font: face, master: made.svg,
  changes: [{ letter: change.letter, what: change.what }] });
const contours = (svg) => (svg.match(/M/g) ?? []).length;

test('each name is offered changes that belong to it', () => {
  const latin = options('inter', 'Zaytoon Cafe');
  assert.ok(latin.some((o) => o.kind === 'cut'), 'a terminal to cut');
  assert.ok(options('poppins', 'Mira').some((o) => o.kind === 'dot'
    && o.letter === 'i'));
  const arabic = options('arabic', AR);
  assert.ok(arabic.some((o) => o.kind === 'dot' && AR.includes(o.letter)));
  for (const o of [...latin, ...arabic]) assert.ok(o.what.length > 7);
});

test('every offered change passes the gate and alters the drawing',
  async () => {
    for (const [face, name] of [['inter', 'Zaytoon Cafe'],
      ['poppins', 'Mira'], ['dm-serif', 'Attar'], ['arabic', AR]]) {
      for (const o of options(face, name)) {
        assert.deepEqual(await letteringFaults(rec(name, face, o)), [],
          `${face} ${name} ${o.id}`);
      }
    }
  });

test('the face without the change is refused as typed', async () => {
  const o = options('inter', 'Mira')[0];
  const bare = draw('inter', 'Mira', null);
  const faults = await letteringFaults(rec('Mira', 'inter', o, bare));
  assert.match(faults.join(), /merely typed/);
});

test('Arabic keeps its dots and joins', () => {
  const o = options('arabic', AR).find((x) => x.kind === 'dot');
  const bare = draw('arabic', AR, null);
  assert.equal(contours(draw('arabic', AR, o).svg), contours(bare.svg));
});

test('spacing changes where letters stand, never their shapes', () => {
  const spaced = draw('inter', 'Avon', null);
  const set = draw('inter', 'Avon', null, { optical: false });
  assert.equal(contours(spaced.svg), contours(set.svg));
  assert.notEqual(spaced.d, set.d);
});

const seat = (answer) => async () => JSON.stringify(answer);
const yes = async () => ({ ok: true, reasons: ['it reads at once'] });

test('the seat picks, the gate and the judge pass it', async () => {
  const first = options('inter', 'Zaytoon')[0];
  const got = await letterName({ name: 'Zaytoon', face: 'inter',
    ask: seat({ choice: first.id, why: 'the cut leans like a leaf' }),
    judge: yes });
  assert.equal(got.ok, true, got.faults?.join());
  assert.equal(got.lettering.label, 'Zaytoon');
  assert.ok(got.lettering.capTop < got.lettering.baseline);
});

test('no clear choice, or a refusing judge, fails closed', async () => {
  const none = await letterName({ name: 'Zaytoon', face: 'inter',
    ask: seat({ choice: 'nothing' }), judge: yes });
  assert.equal(none.ok, false);
  const first = options('inter', 'Zaytoon')[0];
  const refused = await letterName({ name: 'Zaytoon', face: 'inter',
    ask: seat({ choice: first.id, why: 'the cut leans like a leaf' }),
    judge: async () => ({ ok: false, reasons: ['weak'] }),
    up: { rule: async () => ruled('not good enough', false),
      have: async () => had('I have it.') } });
  assert.equal(refused.ok, false);
  assert.match(refused.faults.join(), /weak/);
});

test('an unknown face draws nothing', () => {
  assert.throws(() => draw('comic', 'Mira', null), /face/);
  assert.ok(Object.keys(FACES).includes('script'));
});

test('a cut is made only on a plain stem, never on a serif', () => {
  const cuts = (face, name) => options(face, name)
    .filter((o) => o.kind === 'cut').map((o) => o.letter);
  assert.deepEqual(cuts('abril', 'Nada'), []);
  assert.deepEqual(cuts('inter', 'Zed'), ['d']);
  assert.ok(cuts('inter', 'Lulu').includes('L'));
});

test('no join where the two crossbars already touch', () => {
  assert.ok(!options('inter', 'Coffee').some((o) => o.kind === 'join'));
  assert.ok(options('dm-serif', 'Attar').some((o) => o.kind === 'join'));
});

test('everyday names can be drawn', () => {
  for (const name of ['Noor', 'Sama', 'Zaytoon Cafe', 'Coffee Corner']) {
    assert.ok(['inter', 'poppins', 'archivo'].some((f) =>
      options(f, name).length), name);
  }
});

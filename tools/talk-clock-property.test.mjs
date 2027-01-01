// The tools road of a talk: the named cases (the random runs are in
// talk-clock-property-*.test.mjs, on the same road).
import test from 'node:test';
import assert from 'node:assert/strict';
import { drive, world } from './lib/talk-clock-kit.mjs';
import { opened, PASSABLE, road } from './lib/talk-clock-property-testkit.mjs';
import { asksNewThenRepeats, refusedThenRuled }
  from '../packages/marketing/tests/marketing/services/talk-clock-history.ts';

test('tools road: a manager silent four times is passed', async () => {
  const w = world(1, { asker: 'same', maker: 'same', ruler: 'mute' });
  const x = road(w, [], false, PASSABLE());
  const { bad } = await drive(w, x, 2000);
  assert.deepEqual(bad, []);
  assert.equal(x.talk().ruler, 'managing-director');
});

test('a planted second asking breaks a rule, the first round too',
  async () => {
    const w = world(1, { maker: 'mute', asker: 'mute' });
    const { bad } = await drive(w, road(w, [], true), 0);
    assert.ok(bad.some((x) => / asked 2 times in one pass at 0$/.test(x)),
      bad.join('; '));
  });

// a history no run of one side's calls leaves: the new question and the
// repeat of an answered one both still open, in either order
for (const order of ['the new question first', 'the repeat first']) {
  test(`a new question and a repeat, ${order}: the manager is asked`,
    async () => {
      const w = world(1, { asker: 'yes', maker: 'yes', ruler: 'yes' });
      const h = asksNewThenRepeats(opened());
      if (order === 'the repeat first') {
        h.turns.push(...h.turns.splice(-2).reverse());
      }
      const x = road(w, [], false, h);
      const { bad } = await drive(w, x, 100);
      assert.ok(w.seen.calls.some((c) => c.who === 'ruler' && c.at === 0),
        'the manager was not asked at the first pass');
      assert.equal(x.talk().state, 'confirmed');
      assert.deepEqual(bad, []);
    });
}

// the kit itself, on a road that hands up after the fourth silence
test('a run from a history counts a silence at its first pass', async () => {
  const w = world(1, { asker: 'yes', maker: 'yes', ruler: 'mute' });
  const t = asksNewThenRepeats(opened());
  const road = { talk: () => t, tick: async (min) => {
    if (![0, 10, 60, 360].includes(min)) return;
    w.call('ruler');
    if (min === 360) t.ruler = 'the seat above';
  } };
  const { bad } = await drive(w, road, 360);
  assert.deepEqual(bad.filter((x) => x.startsWith('handed up')), []);
});

test('a refusal before the last ruling holds nobody', async () => {
  const w = world(1, { asker: 'yes', maker: 'yes', ruler: 'yes' });
  const x = road(w, [], false, refusedThenRuled(opened()));
  await x.tick(0);
  assert.deepEqual(w.seen.calls.map((c) => c.who).sort(),
    ['asker', 'maker']);
  assert.equal(x.talk().state, 'confirmed');
});

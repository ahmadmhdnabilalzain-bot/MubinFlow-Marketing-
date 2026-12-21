// LEDGER 4yg, 4lc: the card gates are the concept gates cut down, as
// data, registered as a step so artifact_check serves cards. Proved by
// replaying version 30's five (the own-site run, claude/w-own-site-3 at
// e547bd619) cut down to cards: the gates refuse what the long path
// refused, on the card; and a clean card stands.
import test from 'node:test';
import assert from 'node:assert/strict';
import { V30_FIVE } from './fixtures/cards-v30-five.mjs';
import { registerCardGates } from './lib/concept-cards.mjs';
import { CARD_ART, CARD_GATES, distinctCardFaults, keptColourFaults }
  from './lib/gate-rules-card.mjs';
import { gateFindings, gateLines, gatesOf, STEP_GATES }
  from './lib/gate-rules.mjs';
import { CONCEPT_GATES } from './lib/gate-rules-concept.mjs';
import { ownOrder, otherOrder } from './lib/cards-test-kit.mjs';

const cardOf = (c, i) => ({ id: `card-v-${i + 1}`, idea: c.centralIdea,
  firstScreen: c.heroTreatment, headline: c.headline, lead: c.message,
  look: c.lookAndFeel, motion: c.motion,
  sectorPattern: 'industry-led: the sectors are the idea' });
const good = (o = {}) => ({ id: 'card-g-1', idea: 'Two systems on one '
  + 'stage: {product:1} and {product:2}', firstScreen: 'The real broker '
  + 'screen fills the left; the real company overview overlaps from the '
  + 'right; labelled {product:1} and {product:2}; {action:primary} top '
  + 'right.', headline: 'One platform. Every system your company runs '
  + 'on.', lead: '{product:1} and {product:2} run sales, service and '
  + 'approvals in one place, built for UAE businesses. {action:primary}.',
look: 'Ink #10151C; headline #F4F6F8 on #10151C; action #10151C on '
  + '#F7C948; fine grain.', motion: 'The two screens slide together.',
sectorPattern: 'suite-first: the family at once', ...o });
const run = (order, cards) => gateFindings(CARD_ART, { order,
  body: { cards } });
const said = (r) => r.map((f) => `${f.gate}: ${f.fault}`).join('\n');

test('the card step is registered, every gate named and by code', () => {
  assert.equal(STEP_GATES[CARD_ART], CARD_GATES);
  assert.equal(gatesOf(CARD_ART), CARD_GATES);
  assert.ok(CARD_GATES.every((g) => g.id.startsWith('card-')
    && g.by === 'code' && g.ledger && g.checks));
  const o = ownOrder();
  assert.ok(CARD_GATES.every((g) => gateLines(g, { order: o })
    .startsWith(`- [${g.id}`)));
});

test('every card gate answers a concept gate of the long list', () => {
  const long = new Set(CONCEPT_GATES.map((g) => g.id));
  const of = { 'card-facts': 'signed-facts', 'card-ai-word': 'concept-set',
    'card-ambition': 'ambition', 'card-sector-pattern': 'sector-pattern',
    'card-live-only': 'live-only', 'card-coverage': 'brief-coverage',
    'card-whole-offer': 'whole-offer', 'card-design': 'design',
    'card-copy': 'first-screen-copy', 'card-stock': 'distinct',
    'card-distinct': 'distinct' };
  for (const g of CARD_GATES) {
    if (of[g.id]) assert.ok(long.has(of[g.id]), `${g.id} -> ${of[g.id]}`);
  }
});

test('a clean card of slots stands every gate', () => {
  assert.deepEqual(run(ownOrder(), [good()]), []);
});

test('version 30\'s five, cut to cards, are refused for what they typed '
  + 'and set', () => {
  const o = ownOrder();
  const r = run(o, V30_FIVE.map(cardOf));
  const by = (g) => r.filter((f) => f.gate === g).map((f) => f.fault);
  assert.ok(by('card-facts').some((f) => /types "MubinFlow - Insurance/
    .test(f)), 'typed product names');
  assert.ok(by('card-facts').some((f) => /licence or registration/
    .test(f)), 'a typed licence line (council-4)');
  assert.ok(by('card-size').length === 5, 'all five are long');
  assert.ok(by('card-stock').some((f) => /orbits/.test(f)));
  assert.ok(by('card-coverage').some((f) => /leaves it out/.test(f)));
  assert.ok(by('card-whole-offer').length >= 2);
  assert.ok(by('card-live-only').length >= 1);
});

test('each gate refuses on its own', () => {
  const o = ownOrder();
  const f = (patch, gate) => run(o, [good(patch)]).filter((x) =>
    x.gate === gate).map((x) => x.fault).join('|');
  assert.match(f({ headline: 'An AI platform for every business' },
    'card-ai-word'), /AI/);
  assert.match(f({ lead: 'A basic system for small business owners '
    + 'across the UAE today.' }, 'card-ambition'), /small|basic/);
  assert.match(f({ sectorPattern: 'skyline-hero: pretty' },
    'card-sector-pattern'), /not one of the sector patterns/);
  assert.equal(f({ sectorPattern: 'suite-first' }, 'card-sector-pattern'),
    '');
  assert.match(f({ motion: 'Next up: more products soon, +4 more' },
    'card-live-only'), /only its live products/);
  assert.match(f({ idea: 'One system for {product:1}', firstScreen: 'The '
    + 'real broker screen, {product:1} only.', lead: '{product:1} runs '
    + 'sales and service for UAE businesses of every size, every day.' },
  'card-coverage'), /leaves it out/);
  assert.match(f({ look: 'text #777777 on #888888' }, 'card-design'),
    /contrast/);
  assert.match(f({ look: 'text #123456 on #F4F6F8' }, 'card-design'),
    /not one of the kept colours/);
  assert.match(f({ motion: 'a gold glow pulses over a skyline' },
    'card-stock'), /skyline|gold glow/);
  assert.match(f({ headline: 'Systems' }, 'card-copy'), /headline/i);
});

test('the lead and headline word counts are the copy gate\'s own', () => {
  const o = ownOrder();
  const filled = (n) => `${Array(n).fill('systems').join(' ')}`;
  const L = (n) => run(o, [good({ lead: filled(n) })]).filter((x) =>
    /lead is \d+ words/.test(x.fault));
  assert.equal(L(11).length, 1);
  assert.equal(L(12).length, 0);
  assert.equal(L(35).length, 0);
  assert.equal(L(36).length, 1);
  const H = (n) => run(o, [good({ headline: Array(n).fill('platform')
    .join(' ') })]).filter((x) => /headline is \d+ words/.test(x.fault));
  assert.equal(H(2).length, 1);
  assert.equal(H(3).length, 0);
  assert.equal(H(12).length, 0);
  assert.equal(H(13).length, 1);
});

test('a card never names a rival or the craft benchmark', () => {
  const o = ownOrder();
  const f = (t) => run(o, [good({ motion: t })]).filter((x) =>
    x.gate === 'card-rivals').length;
  assert.equal(f('Slow like Salesforce'), 1);
  assert.equal(f('Scroll like horizonx.so'), 1);
  assert.equal(f('A slow settle'), 0);
  assert.equal(run(otherOrder(), [good({ motion: 'Like Salesforce' })])
    .filter((x) => x.gate === 'card-rivals').length, 0);
});

test('two cards that say one thing: the later is the fault', () => {
  const a = good({ id: 'card-a-1' });
  const b = good({ id: 'card-a-2', headline: 'Another line entirely' });
  assert.match(distinctCardFaults([a, b])[0], /card card-a-2 says what card/);
  const c = good({ id: 'card-a-3', idea: 'Claims and campaigns on a '
    + 'dark desk', firstScreen: 'A tall claims screen rises from below, '
    + 'an approvals card at its right; {product:1}, {product:2}' });
  assert.deepEqual(distinctCardFaults([a, c]), []);
});

test('palette: only the kept colours', () => {
  assert.deepEqual(keptColourFaults({ look: '#10151C on #F4F6F8' }, 'x',
    ownOrder()), []);
  assert.equal(keptColourFaults({ look: '#AA0000' }, 'x', ownOrder()).length,
    1);
  assert.deepEqual(keptColourFaults({ look: '#AA0000' }, 'x', {}), []);
});

test('another order\'s cards are gated by its own products and colours',
  () => {
    const o = otherOrder();
    const c = good({ firstScreen: 'The real screens of {product:1}, '
      + '{product:2} and {product:3} in a row.', lead: '{product:1}, '
      + '{product:2} and {product:3} book clinic visits for UAE clinics '
      + 'and their patients every day.', idea: 'A row of three '
      + 'clinic systems', look: 'Deep #0B2B26; text #F2EFE6 on #0B2B26',
    headline: 'Booking software for every clinic',
    sectorPattern: 'proof-wall: the screens as shipped' });
    assert.equal(said(run(o, [c])), '');
    assert.match(said(run(o, [good()])), /\{product:3\}|card-coverage/);
  });

test('artifact_check serves cards: the host gets the step\'s gates', () => {
  const set = new Map();
  const w = { gates: { set: (k, f) => set.set(k, f) } };
  registerCardGates(w, ownOrder());
  const check = set.get(CARD_ART);
  assert.deepEqual(check({ cards: [good()] }), []);
  assert.ok(check({ cards: [good({ headline: 'Since 2026' })] }).length);
  assert.doesNotThrow(() => registerCardGates({}, ownOrder()));
});

// The concept passes in the live flow (LEDGER 4qo, 4qh, 4vu, 4vc): the
// order runs create, edit, the code checks, then the blind bar test; a
// losing five goes back once; a flag switches to the director-led path;
// every seat reads the same pool prefix. The model door is stubbed
// (scriptedAsk); nothing is paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { inOrder, read, session } from './lib/make-testkit.mjs';
import { scriptedAsk, wireFive } from './lib/concept-testkit.mjs';
import {
  good, keptOf, make, prepare, versioned,
} from './lib/concept-flow-kit.mjs';
import { conceptKeptProblems } from './lib/make-concept-kept.mjs';
import { directionFaults, narrowOf } from './lib/concept-wire.mjs';
import { assemble, REPO } from './lib/model-door.mjs';
import { withActions } from './lib/actions.mjs';

// These tests stand in a maker that submits faults unchecked, to prove the
// host's own gates still judge it (am-40: a real one checks first).
process.env.MAKE_TEST_UNCHECKED = '1';

/** A maker that notes what it was given, then submits. */
const spy = (seen, input) => session(async (r) => {
  seen.push({ system: r.system, first: r.first });
  const out = (await r.dispatch('artifact_submit', input())).text;
  if (!/"ok":\s*true/.test(out)) throw new Error(`refused: ${out}`);
  r.emit({ kind: 'message', text: 'Submitted for review.' });
});

async function made(name, wire = {}, opts = {}) {
  const w = await prepare(name);
  const seen = [];
  const one = versioned(good(w, await keptOf()));
  const a = scriptedAsk(['approved'], false, wire);
  const r = await make(w, opts, inOrder(spy(seen, one)), a.ask);
  return { w, seen, a, r, order: read(w.file) };
}

const head = (calls, n) => calls.slice(0, n).join(',');

test('4qo: the order runs create, edit, the bar test, and records it',
  async () => {
    const { a, r, order } = await made('wire-order');
    assert.equal(r.code, 0, r.out);
    assert.equal(head(a.wire.calls, 5), 'create,edit,fresh,judge,bench');
    assert.equal(a.wire.calls.at(-1), 'review');
    assert.deepEqual({ ...order.barTest, reasons: 0, narrow: 0 },
      { oursWins: true, rounds: 1, retried: false, path: 'create-edit',
        reasons: 0, narrow: 0 });
  });

test('4qo: a losing five goes back to the create pass once, with the '
  + 'judge\'s reasons', async () => {
  // the retried five differ, as a second making would
  let n = 0;
  const five = () => { n += 1; return wireFive().map((d) => (n > 1
    ? { ...d, proof: `${d.proof} Seen on screen.` } : d)); };
  const { a, r, order } = await made('wire-lose', { lose: 1, five });
  assert.equal(r.code, 0, r.out);
  // the fresh set of the same site and words is not bought again
  assert.equal(head(a.wire.calls, 7),
    'create,edit,fresh,judge,create,edit,judge');
  assert.doesNotMatch(a.wire.created[0], /THE BLIND JUDGE/);
  assert.match(a.wire.created[1], /THE BLIND JUDGE'S REASONS[\s\S]*ours reads/);
  assert.equal(order.barTest.rounds, 2);
  assert.equal(order.barTest.retried, true);
  assert.equal(order.barTest.oursWins, true);
});

test('4qo: a five that loses twice is recorded as lost, sent back only '
  + 'once, and its weakest concepts are marked narrow', async () => {
  const { a, order } = await made('wire-lost', { lose: 2 });
  assert.equal(a.wire.created.length, 2, 'one send-back, no more');
  assert.equal(order.barTest.oursWins, false);
  assert.equal(order.barTest.rounds, 2);
  assert.ok(order.barTest.narrow.length > 0);
  const talk = order.records.at(-1).talks.find((t) => t.channel
    === 'concept-bar');
  assert.deepEqual([talk.asker, talk.to, talk.state],
    ['creative-director', 'copywriter', 'confirmed']);
});

test('narrowOf marks our concepts ranked below the fresh best', () => {
  const v = { oursWins: false, conceptOrder: [{ kind: 'ours', concept: 3 },
    { kind: 'fresh', concept: 1 }, { kind: 'ours', concept: 1 },
    { kind: 'ours', concept: 2 }] };
  assert.deepEqual(narrowOf(v), [1, 2]);
  assert.deepEqual(narrowOf({ ...v, oursWins: true }), []);
});

test('4qh: a concept the editor marks narrow reaches the maker marked, '
  + 'and may be rewritten; any other keeps its idea', async () => {
  const { seen, r, order } = await made('wire-narrow', { narrow: [2] });
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(order.barTest.narrow, [2]);
  // the director read the editor's mark and took it
  const talk = order.records.at(-1).talks.find((t) => t.channel
    === 'concept-edit');
  assert.deepEqual([talk.asker, talk.to, talk.state],
    ['creative-director', 'copywriter', 'confirmed']);
  assert.match(seen[0].system, /"narrow":true/);
  assert.match(seen[0].system, /MAY rewrite it/);
  assert.doesNotMatch(seen[0].system, /keeping the council's IDEA/);
  const [c] = await keptOf();
  const rewritten = { ...c, headline: 'Sectors, listed', message: 'A list.',
    leadBelief: 'None.', centralIdea: 'Eight sectors in a row.' };
  assert.ok(conceptKeptProblems(rewritten, c).length > 0);
  assert.deepEqual(conceptKeptProblems(rewritten, { ...c, narrow: true })
    .filter((p) => /idea/.test(p)), []);
});

test('4qo: the hard rules are checked in code after the making', () => {
  const ok = wireFive();
  assert.deepEqual(directionFaults(ok), []);
  const bad = [{ ...ok[0], lead: 'Powered by AI' }, ok[1],
    { ...ok[2], headline: ok[1].headline, proof: 'Fully compliant' },
    { ...ok[3], buttons: '' }];
  const out = directionFaults(bad).join('\n');
  assert.match(out, /5 directions are needed/);
  assert.match(out, /direction 1: uses "AI"/);
  assert.match(out, /direction 3: headline repeats/);
  assert.match(out, /direction 3: claims compliance/);
  assert.match(out, /direction 4: buttons is empty/);
});

test('4qo: directions that still break a rule after the edit are refused, '
  + 'nothing is made', async () => {
  const five = () => wireFive().map((d, i) => (i === 0 ? { ...d,
    lead: 'Powered by AI' } : d));
  const { a, r } = await made('wire-ai', { five });
  assert.notEqual(r.code, 0);
  assert.match(r.out, /make-wire: .*uses "AI"/);
  assert.equal(head(a.wire.calls, 4), 'create,edit,edit');
  assert.ok(!a.wire.calls.includes('fresh'), 'no judge is paid for');
});

/** Runs with the flag file given; the variable is put back after. */
async function withFlag(flag, fn) {
  const file = path.join(process.env.TMPDIR ?? '/tmp',
    `concept-wire-${process.pid}-${Date.now()}.json`);
  fs.writeFileSync(file, JSON.stringify(flag));
  process.env.MF_CONCEPT_WIRE_FILE = file;
  try { return await fn(); } finally {
    delete process.env.MF_CONCEPT_WIRE_FILE;
    fs.rmSync(file, { force: true });
  }
}

test('4vu: the shipped flag is off; on, the director writes the five and '
  + 'one seat that wrote none checks them', async () => {
  const shipped = JSON.parse(fs.readFileSync(path.join(REPO, 'org',
    'concept-wire.json'), 'utf8'));
  assert.equal(shipped.directorLed, false, 'default off');
  const off = await made('wire-off');
  assert.equal(off.a.wire.edited.length, 1);
  assert.equal(off.a.wire.independent.length, 0);
  const on = await withFlag({ directorLed: true, barRetries: 1,
    independentSeat: 'marketing-strategist' }, () => made('wire-on'));
  assert.equal(on.r.code, 0, on.r.out);
  assert.equal(on.a.wire.edited.length, 0, 'no edit pass on this path');
  assert.equal(on.a.wire.independent.length, 1);
  assert.match(on.a.wire.created[0], /You are the creative director/);
  assert.equal(on.order.barTest.path, 'director-led');
  assert.match(on.seen[0].system, /creative director's own directions/);
  const rev = on.a.wire.doors.find((d) => /^You are the creative director/
    .test(d.task) || d.task.includes('creative director\'s own'));
  assert.ok(rev, 'the director\'s review is given its own directions');
  const seat = on.a.wire.doors.find((d) => /^Read the five/.test(d.task));
  assert.equal(seat.agent, 'marketing-strategist');
});

test('4vu: an independent seat that asks for changes returns the five '
  + 'to the maker', async () => {
  const w = await prepare('wire-seat');
  const seen = [];
  const one = versioned(good(w, await keptOf()));
  const a = scriptedAsk(['approved'], false,
    { independent: 'changes-asked' });
  const r = await withFlag({ directorLed: true, barRetries: 0,
    independentSeat: 'marketing-strategist' }, () => make(w, {},
    inOrder(spy(seen, one), spy(seen, one), spy(seen, one)), a.ask));
  assert.notEqual(r.code, 0);
  assert.match(r.out, /still fails after its review revisions/);
  assert.equal(a.wire.independent.length, 3);
});

test('4vc: maker, director, judge and the independent seat read the '
  + 'same pool prefix', async () => {
  const on = await withFlag({ directorLed: true, barRetries: 1,
    independentSeat: 'marketing-strategist' }, () => made('wire-pool'));
  const prefixes = new Set(on.a.wire.doors.map((d) => d.prefix));
  assert.equal(prefixes.size, 1, 'one prefix on every call of the order');
  const agents = new Set(on.a.wire.doors.map((d) => d.agent));
  assert.ok(agents.has('creative-director') && agents.has(
    'marketing-strategist'));
  // the concept step's rules, as every seat of the order is sent them
  const door = (role) => withActions({ ruleStep: 'web-concept' }, () =>
    assemble(role, REPO, { service: 'website' }));
  const [maker, director, judge, seat] = ['creative-director',
    'creative-director', 'creative-director', 'marketing-strategist'].map(door);
  assert.equal(judge.agent, director.agent, 'the judge is the director\'s '
    + 'seat');
  for (const k of [director, judge, seat]) {
    assert.equal(k.prefix, maker.prefix);
  }
  assert.equal([...prefixes][0], maker.prefix);
});

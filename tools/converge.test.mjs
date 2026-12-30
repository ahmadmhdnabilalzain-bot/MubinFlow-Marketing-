// am-40: an agent could not see a step's gates before it submitted, so
// it learnt each rule only by being refused for it. Every gate is data
// (tools/lib/gate-rules*.mjs): `make` runs that list, the agent's
// `artifact_check` runs the same list on a draft, and the maker's and
// the reviewer's task text is printed from it.
import { LIVE } from './lib/website-order.mjs';
import { barLines, withSector } from './lib/sector-bar-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { register } from 'tsx/esm/api';
import {
  FIXTURE, inFixture, replay, replayPatch,
} from './converge-replay.mjs';
import {
  gateBrief, gateFaults, gateLines, gatesOf, STEP_GATES,
} from './lib/gate-rules.mjs';
import { makerShared, reviewContext } from './lib/make-concept.mjs';
import { CHECK_FIRST, makeTodo } from './lib/make-text.mjs';

register();
const NAMES = ['suite-first', 'industry-led', 'proof-wall'];
const order = { client: 'x', job: 'agency-only',
  sectorPatterns: { names: NAMES, ledger: '4xt' } };
const flat = (v) => (Array.isArray(v) ? v.join(', ') : String(v));
const src = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');

test('am-40: every recorded refusal of attempts 11 and 12 is told by '
  + 'artifact_check before any submission, and nothing is stored',
async () => {
  const r = await replay();
  assert.ok(r.reasons >= 57, `recorded reasons: ${r.reasons}`);
  // rule 4za removed length and count ceilings, so those recorded
  // refusals no longer happen; every other one is still told
  const missed = r.rows.flatMap((x) => x.reasons).filter((x) => !x.caught);
  assert.deepEqual(missed.filter((x) => !/: Too big:/.test(x.reason)), []);
  assert.equal(r.caught, r.reasons - missed.length);
  assert.ok(r.caught >= 22, `still told: ${r.caught}`);
  assert.equal(r.stored, 0);
  assert.ok(r.rows.every((x) => x.reasons.length > 0));
});

// the maker's and the reviewer's text, each limit, list and refusal
test('am-40: every gate of every gated step is in its task text', () => {
  for (const [artifact, gates] of Object.entries(STEP_GATES)) {
    assert.ok(gates.length > 0, artifact);
    for (const who of ['maker', 'reviewer']) {
      const text = gateBrief(artifact, { order }, who);
      for (const g of gates) {
        assert.ok(text.includes(`[${g.id}`), `${artifact} ${who} ${g.id}`);
        assert.ok(text.includes(g.checks), `${g.id}: its rule`);
        for (const v of Object.values(g.limits ?? {})) {
          assert.ok(text.includes(flat(v)), `${g.id}: limit ${flat(v)}`);
        }
        for (const r of g.refusals ?? []) {
          assert.ok(text.includes(r), `${g.id}: refusal text`);
        }
      }
    }
  }
});

test('am-40: a list a gate reads from the order is printed from the '
  + 'order', () => {
  const g = gatesOf('website-concept').find((x) => x.id
    === 'sector-pattern');
  for (const n of NAMES) assert.ok(gateLines(g, { order }).includes(n), n);
});

test('am-40: the concept maker and its reviewer are given the gate '
  + 'text, and every maker is told to check first', () => {
  const maker = makerShared('', order, [], 0, 'b', 's', 'd');
  assert.ok(maker.includes(gateBrief('website-concept', { order })));
  assert.ok(reviewContext(order, '').includes(gateBrief('website-concept',
    { order }, 'reviewer')));
  for (const a of ['website-concept', 'client-brief',
    'assessment-website']) assert.ok(makeTodo(a).includes(CHECK_FIRST), a);
  assert.match(CHECK_FIRST, /artifact_check/);
});

test('am-40: every gate is run by code or named as the host\'s; the '
  + 'check tool and `make` run one list', () => {
  for (const gates of Object.values(STEP_GATES)) {
    for (const g of gates) {
      assert.ok(typeof g.run === 'function' || g.by === 'host', g.id);
      assert.ok(g.checks.length > 20 && g.ledger, g.id);
    }
  }
  // the step's gate file holds no gate of its own: only the list
  const own = src('./lib/concept-gates.mjs').replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');
  const calls = [...own.matchAll(/\b(\w+(?:Problems|Faults|Gate))\(/g)]
    .map((m) => m[1]).filter((n) => !['gateFaults', 'conceptGateFaults',
      'conceptDraftFaults'].includes(n));
  assert.deepEqual(calls, []);
  assert.match(src('./lib/make-concept-run.mjs'), /registerConceptGates\(/);
  assert.match(src('./lib/visual-flow-make.mjs'),
    /w\.gates\?\.set\(artifact/);
  assert.match(src('./lib/make-host.mjs'), /stepGates/);
});

test('am-40: the gates of a document tell all their faults in one pass',
  () => {
    const m = { marketingUploadFaults: () => ['an upload fault'] };
    const got = gateFaults('client-brief', { m, order, body: {
      note: 'my tools could not call the site' } });
    assert.ok(got.includes('an upload fault'));
    assert.ok(got.length >= 2, got.join(' | '));
  });

test('4xx: attempt 12 is repaired by a two-field patch', async () => {
  // the recording predates 5af and 5bb: its concepts state their scenes
  // now, and name no family of scenes drawn in code
  const shut = { lighting: 'cards', finish: 'buttons', world: 'timelines' };
  const amend = (body, order) => body.landingConcepts.forEach((c) => {
    Object.assign(c, barLines(withSector(order)));
    // and no product is marked live (5bk)
    c.suite = { ...c.suite, how: 'Both products, each with its action.' };
    c.elementFamily = shut[c.elementFamily] ?? c.elementFamily;
  });
  const r = await replayPatch(FIXTURE, { amend });
  assert.ok(r.before.length > 0, 'the whole check told its faults');
  assert.deepEqual(r.patched, ['landingConcepts.3.headline',
    'landingConcepts.4.headline']);
  assert.ok(r.clean, r.faults.join(' | '));
  assert.ok(r.patchBytes * 20 < r.wholeBytes, `${r.patchBytes} bytes`);
});

test('am-40: every list a gate checks is printed from the order',
  async () => {
    await inFixture(FIXTURE, ({ order: fixed }) => {
      let seen = 0;
      for (const [artifact, gates] of Object.entries(STEP_GATES)) {
        for (const g of gates.filter((x) => x.lists)) {
          for (const who of ['maker', 'reviewer']) {
            const text = gateBrief(artifact, { order: fixed }, who);
            for (const v of Object.values(g.lists({ order: fixed }))) {
              for (const item of [v].flat().filter((x) => x !== undefined)) {
                seen += 1;
                assert.ok(text.includes(String(item)),
                  `${g.id} ${who}: ${item}`);
              }
            }
          }
        }
      }
      assert.ok(seen > 0);
    });
  });

test('the CLI keeps the five as make keeps them', async () => {
  const { keptOf } = await import('./concept-gates.mjs');
  const orderFile = `${LIVE}/order.json`;
  await inFixture(FIXTURE, async ({ order, kept }) => {
    const got = await keptOf(order, orderFile);
    assert.deepEqual(got.kept.map((c) => c.headline),
      kept.map((c) => c.headline));
    const wire = JSON.parse(fs.readFileSync(
      `${LIVE}/docs/website-concept-wire.json`, 'utf8'));
    assert.equal(got.kept[0].headline, wire.directions[0].headline);
  });
});

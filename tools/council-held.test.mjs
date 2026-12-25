// The real council command on stand-ins: a seat that breaks below the
// quorum holds the order's step (exit 75), records nothing.
import { receiveEvent } from './payment-event.fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { councilCommand } from './lib/visual-flow-council.mjs';
import { heldWords, stepResult } from './lib/website-order-step.mjs';
import { needsOf, refusals } from './visual-flow.mjs';
import { init } from './lib/visual-flow-init.mjs';
import { startProblems } from './lib/step-loop.mjs';
import { EXISTING_BRAND, signedIntake, websiteAnswers }
  from './lib/intake-testkit.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'council-flow-'));
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2));
const deps = (extra = {}) => ({ read, write, needsOf, refusals, ...extra });

function openOrder(name, change = {}, noRead = false) {
  const intake = path.join(dir, `${name}-intake.json`);
  write(intake, signedIntake({ brandSource: EXISTING_BRAND,
    brief: { 'The business': 'A home bakery in Dubai that sells cakes.',
      'Who buys': 'Families and offices in Dubai ordering for events.',
      'What is sold': 'Custom cakes, boxes of pastries and gift sets.',
      'The goal': 'More repeat orders and more office accounts.',
      'The brand': 'Warm, homely and exact, in English and Arabic.',
      'What sets it apart': 'Small batches baked the same morning.',
      'Legal pages': 'The standard legal pages under UAE rules.',
      },
    floor: { ...websiteAnswers(), ...Object.fromEntries(['motion', 'prices',
      'pageWords', 'serviceDetail', 'legalPages', 'traffic', 'maintainer']
      .map((k) => [k, { value: 'Given.', at: '2026-12-16T09:00:00.000Z' }])) },
    ...change }));
  const order = path.join(dir, `${name}-order.json`);
  init(order, { intake, job: 'client', client: 'demo-bakery',
    signed: 'client-brief', ...(noRead ? {} : { read: 'b.md',
      'read-by': 'strategist', 'read-signed-by': 'creative-director' }) });
  receiveEvent(order); // LEDGER 4re: concept work needs a paid order
  return order;
}

/** A member that answers each round from its prompt, as a model would. */
function member(id, vendor, bench = 'council') {
  const pick = (p, re) => [...p.matchAll(re)].map((m) => m[1]);
  return { id, vendor, model: `${id}-model`, readsPacks: false,
    async ask(a) {
      const p = a.prompt;
      const logo = /logo file: (\S+)/.exec(p)?.[1];
      const cols = /colours: ([0-9A-F, ]+)/.exec(p)?.[1].split(', ') ?? [];
      const ids = pick(p, /^(S\d+): /gm);
      const out = (o) => ({ text: JSON.stringify(o), costUsd: 0.01 });
      if (p.startsWith('Confirm the ruling')) {
        return out({ confirm: true, words: 'Agreed: I take the five.' });
      }
      if (a.phase === 'brainstorm') {
        return out({ sector: 's', attractive: 'a', extraValue: 'v',
          core: /website knowledge core, id (\w{16})/.exec(p)?.[1] });
      }
      if (a.phase === 'draft') {
        return out({ concepts: [1, 2].map((n) => concept(id, n, logo,
          cols, given(p)[n - 1] ?? ids[0], p)) });
      }
      if (a.phase === 'review') {
        const rows = JSON.parse(p.slice(p.indexOf('\n[\n', p.indexOf(
          '[DATA drafts')) + 1, p.lastIndexOf('\n]\n[END DATA]') + 2));
        const seen = new Set();
        const first = rows.filter((r) => !seen.has(r.statement)
          && seen.add(r.statement)).map((r) => r.label);
        const rest = rows.map((r) => r.label).filter((l) => !first
          .includes(l));
        return out({ backs: [...first, ...rest].slice(0, 6),
          comment: 'ok' });
      }
      if (a.phase === 'distinct') return out({ same: [], why: 'ok' });
      const x = a.prompt.slice(a.prompt.indexOf('Set X'),
        a.prompt.indexOf('Set Y'));
      const ref = x.includes('Constellation');
      return out({ why: 'w', better: bench === 'tie' ? 'tie'
        : (bench === 'council') === !ref ? 'X' : 'Y' });
    } };
}

/** The statements dealt to the member, from its prompt. */
const given = (p) => /in this\s+order: ([S0-9, ]+)\./.exec(p)?.[1]
  .split(', ') ?? [];

function concept(id, n, logo, cols, statement, p) {
  const ruleId = /### ([A-Z]\d+)\./.exec(p)?.[1] ?? 'L1';
  return { headline: `H ${id} ${n}`, message: `Msg ${id}${n}x ${id}${n}y`,
    leadBelief: `Bel ${id}${n}x ${id}${n}y`,
    centralIdea: `Ide ${id}${n}x ${id}${n}y`,
    layout: ['hero', `story ${id} ${n}`, 'work', 'contact'],
    palette: [...cols, `${(n * 40 + id.length).toString(16)
      .padStart(2, '0').toUpperCase()}7755`], logo,
    lookAndFeel: 'look', type: { families: 'f', scale: 's' },
    heroTreatment: `Hero ${id} ${n}`, suite: { live: ['A', 'B'],
      coming: [], how: 'row' }, productAndWork: 'p', motion: 'm',
    statement, shows: 'none', screenIds: [], sampleLabelled: true,
    pagePicturePrompt: `page ${id} ${n}`, cites: [ruleId] };
}

const three = (b) => [member('alpha', 'anthropic', b),
  member('beta', 'google', b), member('gamma', 'anthropic', b)];

test('a real council with a seat that breaks is held, not refused, and '
  + 'files its answers for the next run', async () => {
  const f = openOrder('stand-in');
  const dir = `${f}.council`;
  const seats = three();
  const ask = seats[1].ask.bind(seats[1]);
  seats[1].ask = async (a) => (a.phase === 'review'
    ? Promise.reject(new Error('stand-in outage')) : ask(a));
  process.exitCode = 0;
  await councilCommand(f, { 'job-number': 'C-0001-J001', 'run-dir': dir },
    deps({ members: seats }));
  assert.equal(process.exitCode, 75);
  assert.deepEqual(read(f).records, []);
  // it comes back with the seat well: the filed answers are not bought again
  const again = three();
  const asked = [];
  for (const m of again) {
    const real = m.ask.bind(m);
    m.ask = async (a) => { asked.push(`${m.id} ${a.phase}`); return real(a); };
  }
  process.exitCode = 0;
  await councilCommand(f, { 'job-number': 'C-0001-J001', 'run-dir': dir },
    deps({ members: again }));
  assert.equal(process.exitCode ?? 0, 0);
  assert.equal(read(f).records.length, 1);
  for (const bought of ['alpha brainstorm', 'beta brainstorm',
    'gamma brainstorm', 'alpha draft']) {
    assert.ok(!asked.includes(bought), `${bought} was bought again`);
  }
});

test('a director whose writing fails the gate is named with both drafts',
  async () => {
    const f = openOrder('drafts');
    const dir = `${f}.council`;
    process.exitCode = 0;
    await councilCommand(f, { 'job-number': 'C-0001-J001', 'run-dir': dir },
      { ...deps({ members: three() }), runCouncil: async () => ({
        status: 'held', heldFor: 'technical', refusedWhy: 'the gate: finding',
        heldDrafts: ['{"one":1}', '{"two":2}'] }) });
    process.exitCode = 0;
    const said = stepResult('council-record', 75, heldWords(f));
    assert.equal(said.code, 'technical');
    assert.ok(said.message.includes('the gate: finding'));
    for (const n of [1, 2]) {
      const file = path.join(dir, `director-draft-${n}.json`);
      assert.ok(said.message.includes(file), file);
      assert.ok(fs.existsSync(file));
    }
  });

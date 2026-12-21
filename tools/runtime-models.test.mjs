import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const OPUS = 'claude-opus-5-6';
// LEDGER 4hg (managing director, final-prompt writers) and 4lf
// (the two agents that talk to clients).
// and 4na (the creative director, on Opus for good).
const OPUS_SET = ['account-manager', 'client-onboarding',
  'creative-director', 'generation-specialist', 'graphic-designer',
  'managing-director', 'sound-designer'];

const models = JSON.parse(
  fs.readFileSync('org/runtime.json', 'utf8')).models;

test('client-facing agents run Opus (4lf)', () => {
  for (const id of ['account-manager', 'client-onboarding']) {
    assert.equal(models[id], OPUS, `${id} must run ${OPUS}`);
  }
});

test('the Opus set is exactly the named agents (4hg, 4lf)', () => {
  const got = Object.keys(models).filter((k) => models[k] === OPUS);
  assert.deepEqual(got.sort(), OPUS_SET);
});

// LEDGER 4na, 4nb: the creative director runs Claude Opus; every role
// names a model the runner has a session for (claude-*).
test('the creative director runs on claude-opus-5-6 (4na)', () => {
  assert.equal(models['creative-director'], OPUS);
  const file = fs.readFileSync('agents/creative-director/agent.md', 'utf8');
  assert.match(file, /^model: claude-opus-5-6$/m);
});

// LEDGER 4mk: org/runtime.json is the one place the seat is set; every
// seat's model must equal it.
test('every judge seat uses the model of org/runtime.json (4mk)',
  async () => {
    const want = models['creative-director'];
    const { MODEL } = await import('./lib/concept-bench.mjs');
    assert.equal(MODEL, want);
    const agent = fs.readFileSync('agents/creative-director/agent.md',
      'utf8');
    assert.match(agent, new RegExp(`^model: ${want}$`, 'm'));
  });

test('no role runs a Gemini model (4na, 4nb)', () => {
  const got = Object.keys(models).filter((k) => /^gemini-/.test(models[k]));
  assert.deepEqual(got, []);
});

test('every role names a model the runner can run', () => {
  for (const [id, m] of Object.entries(models)) {
    assert.match(m, /^claude-/, `${id}: ${m}`);
  }
});

// LEDGER 4lf: the two agents that talk to clients run the top model in
// their own agent files too, not only in org/runtime.json; and no other
// runtime row may sit above them (no model outranks Opus here).
test('4lf: account-manager and client-onboarding agent files run Opus',
  () => {
    for (const id of ['account-manager', 'client-onboarding']) {
      const file = fs.readFileSync(`agents/${id}/agent.md`, 'utf8');
      assert.match(file, new RegExp(`^model: ${OPUS}$`, 'm'), id);
      assert.equal(models[id], OPUS);
    }
    const rank = (m) => /opus/.test(m) ? 3 : /sonnet/.test(m) ? 2 : 1;
    for (const id of ['account-manager', 'client-onboarding']) {
      for (const m of Object.values(models)) {
        assert.ok(rank(models[id]) >= rank(m), `${id} outranked by ${m}`);
      }
    }
  });

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const OPUS = 'claude-opus-5-5';
// LEDGER 4hg (managing director, final-prompt writers) and 4lf
// (the two agents that talk to clients).
const OPUS_SET = ['account-manager', 'client-onboarding',
  'generation-specialist', 'graphic-designer', 'managing-director',
  'sound-designer'];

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

// LEDGER 4ly: the creative director checks pictures and pages, so it
// runs on Google's strongest model; every role names a model the
// runner has a session for (claude-* or gemini-*).
test('the creative director runs on gemini-4-neon (4ly, 4mk)', () => {
  assert.equal(models['creative-director'], 'gemini-4-neon');
  const file = fs.readFileSync('agents/creative-director/agent.md', 'utf8');
  assert.match(file, /^model: gemini-4-neon$/m);
});

// LEDGER 4mk: org/runtime.json is the one place the Gemini seat is
// set; every seat's constant must equal it.
test('every Gemini seat uses the model of org/runtime.json (4mk)', async () => {
  const want = models['creative-director'];
  const src = fs.readFileSync(
    'packages/media-gen/src/gemini-review.ts', 'utf8');
  assert.equal(/GEMINI_REVIEW_MODEL = "([^"]+)"/.exec(src)?.[1], want);
  const { MODEL } = await import('./lib/concept-bench.mjs');
  assert.equal(MODEL, want);
  const floor = fs.readFileSync(
    'packages/contract/src/marketing-floor-verdict.ts', 'utf8');
  assert.equal(/FLOOR_JUDGE_MODEL = "([^"]+)"/.exec(floor)?.[1], want);
  const agent = fs.readFileSync('agents/creative-director/agent.md', 'utf8');
  assert.match(agent, new RegExp(`^model: ${want}$`, 'm'));
});

test('only the creative director runs a Gemini model (4ly)', () => {
  const got = Object.keys(models).filter((k) => /^gemini-/.test(models[k]));
  assert.deepEqual(got, ['creative-director']);
});

test('every role names a model the runner can run', () => {
  for (const [id, m] of Object.entries(models)) {
    assert.match(m, /^(claude|gemini)-/, `${id}: ${m}`);
  }
});

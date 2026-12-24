// A loop seat writes through its tools, not in its answer: its claim is
// checked against what it wrote. A stored run is replayed through the
// loop's door with no model behind it.
import './lib/open-hold-for-tests.mjs';
import { barAnswer } from './lib/sector-bar-testkit.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble, REPO } from './lib/model-door.mjs';
import { barFor } from './lib/sector-bar.mjs';
import { withSectorBar } from './lib/sector-bar-door.mjs';
import { readUsage, withUsage, writeCap } from './lib/usage.mjs';
import { doorSession } from '../packages/runner/src/door-session.ts';

const RUN = 'jobs/mubinflow-ae-site/runs/'
  + 'assessment-website-web-developer-submit.jsonl';
const stored = fs.readFileSync(path.join(REPO, RUN), 'utf8').trim()
  .split('\n').map((l) => JSON.parse(l))
  .find((e) => e.name === 'artifact_submit').input;

// a rule of a file every website call carries whole
function aRule() {
  const { whole } = assemble('web-developer', REPO,
    { service: 'website' }).pool.carried;
  for (const file of whole) {
    const line = fs.readFileSync(path.join(REPO, file), 'utf8').split('\n')
      .find((l) => /^[A-Za-z]+( [a-z]+){7,}/.test(l));
    if (line) return { file, rule: line.split(' ').slice(0, 8).join(' ') };
  }
  throw new Error('no carried file has a plain line');
}

// a website call names its order and answers its sector bar (5af)
const ORDER = { orderId: 'o-1', sector: 'software', signed: [] };
const lines = barAnswer({ bar: { points: barFor(ORDER).points } });

async function replay(input, said) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'loop-claim-'));
  const dir = path.join(root, 'internal', 'INT-test');
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 5);
  const inner = { run: async (r) => {
    await r.dispatch('artifact_submit', input);
    r.emit({ kind: 'message', text:
      `Submitted.\n<guides>${said}</guides>${lines}` });
    return { reason: 'finished', turns: 1, costMicros: 1000,
      usage: { inputTokens: 10, outputTokens: 5 } };
  } };
  await withSectorBar(() => ORDER, () => withUsage({ job: 'INT-test',
    step: 'assessment-website', role: 'web-developer', service: 'website',
    root }, () => doorSession(inner, { estimateUsd: 0.1 }).run({ system: 's',
    first: 'f', model: 'claude-opus-5-6', tools: [], native: [],
    limits: {}, signal: new AbortController().signal,
    dispatch: async () => ({ answer: 'ok' }), emit: () => {} })));
  return readUsage(dir).at(-1).pool.worked;
}

test('a claim shown only in what the run wrote counts as shown', async () => {
  const { file, rule } = aRule();
  const said = `G1: x\nworked: ${file} :: ${rule}`;
  const wrote = { ...stored, note: `${rule}.` };
  assert.deepEqual(await replay(wrote, said),
    [{ file, is: 'checked', shown: true }]);
  assert.deepEqual(await replay(stored, said),
    [{ file, is: 'checked', shown: false }]);
});

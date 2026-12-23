// A picture call the gateway did not send says nothing about the model:
// no model is counted as tried, the one remake is kept, and the step is
// not composed without its picture. Stand-ins only.
import './lib/gate-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { afterChanges } from './lib/picture-remake.mjs';

const STEP = 'website-visuals';
const REVIEW = 'VERDICT: changes-asked\nVersion: v1\n- the sky is flat\n';
const WHY = 'image call failed: usage refused: the cap is reached; '
  + 'nothing was sent';

function order(rounds) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-remake-'));
  const png = path.join(dir, 'p.png');
  fs.writeFileSync(png, 'p');
  const o = { client: 'c', signed: [], records: rounds.map((round) =>
    ({ artifact: STEP, kind: 'make', round, files: [png] })) };
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(o));
  return { file, o };
}

const flow = { main: async () => {
  throw new Error('nothing is filed for a call that was not sent');
} };

const refusals = [
  async () => { throw new Error(WHY); },
  async () => ({ ok: false, code: 'failed', message: WHY }),
];

for (const [n, rounds] of [[1, [1]], [2, [1, 2]]]) {
  test(`round ${n}: a refused call is neither a try nor a composition`,
    async () => {
      for (const make of refusals) {
        const { file, o } = order(rounds);
        const r = await afterChanges({ file, step: STEP, order: o,
          made: o.records.at(-1), review: REVIEW, flow, deps: { make },
          sign: async () => { throw new Error('signed'); } });
        assert.equal(r.ok, false);
        assert.equal(r.code, 'not-connected');
        assert.match(r.message, /usage refused/);
        const after = JSON.parse(fs.readFileSync(file, 'utf8'));
        assert.deepEqual(after.remakeTried ?? [], []);
        assert.deepEqual(after.modelsTried?.[STEP] ?? [], []);
      }
    });
}

// The owner (LEDGER 5dh): a manager who decides between two agents does it
// on the ruling model of org/runtime.json; every other call of the seat
// stays on the seat's own. Seen at the model door, on a stand-in command.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { tempDir } from './lib/cards-test-kit.mjs';
import { claudeAsk } from './lib/claude-ask.mjs';
import { had, ruled, jobTalks }
  from './lib/had-testkit.mjs';
import { settle } from './lib/talks.mjs';
import { writeCap, withUsage } from './lib/usage.mjs';

const dir = tempDir('ruling-model-');
const bin = path.join(dir, 'bin');
const seen = path.join(dir, 'seen');
fs.mkdirSync(bin);
// a stand-in command: notes the model it was asked for and serves it
fs.writeFileSync(path.join(bin, 'claude'), `#!/usr/bin/env node
const a = process.argv.slice(2);
const model = a[a.indexOf("--model") + 1];
require("fs").appendFileSync(${JSON.stringify(seen)}, model + "\\n");
process.stdin.resume();
process.stdin.on("end", () => console.log(JSON.stringify({
  type: "result", result: "ok", total_cost_usd: 0.01, session_id: "s",
  modelUsage: { [model]: {} },
  usage: { input_tokens: 5, output_tokens: 5 } })));
`, { mode: 0o755 });
process.env.PATH = `${bin}${path.delimiter}${process.env.PATH}`;
process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
process.env.MF_WARM_FILE = path.join(dir, 'warm.json');
writeCap(path.join(process.env.MF_JOBS_ROOT, 'internal', 'INT-rule'), 100);

const RUNTIME = JSON.parse(fs.readFileSync(new URL('../org/runtime.json',
  import.meta.url), 'utf8'));

const call = (seat, task) => withUsage({ job: 'INT-rule', step: 'talk',
  role: seat, service: 'logo-and-identity' }, () => claudeAsk({
  model: RUNTIME.models[seat], system: 'You answer.', task,
  channel: 'direction' }));

for (const seat of ['account-manager', 'operations-manager',
  'performance-lead']) {
  test(`${seat} rules on the ruling model, and works on its own`,
    async () => {
      fs.rmSync(seen, { force: true });
      let asked = 0;
      await settle(jobTalks(), { id: 'x/1', channel: 'direction',
        opener: 'copywriter', answerer: 'creative-director',
        about: 'Usable?', answer: 'Draft.', again: async () => 'Still.',
        act: null,
        read: async () => {
          await call(seat, 'Read it.');
          return { settled: false, words: 'No hour.' };
        },
        material: () => 'the draft',
        rule: async () => {
          await call(seat, 'Rule on it.');
          return ruled('Say the hour.');
        },
        have: async () => {
          asked += 1;
          return asked === 1
            ? '{"confirmed":false,"words":"Which hour?"}' : had('Yes.');
        } });
      const own = RUNTIME.models[seat];
      const by = fs.readFileSync(seen, 'utf8').trim().split('\n');
      assert.notEqual(own, RUNTIME.rulingModel);
      // two reads, the ruling, the manager's answer to the question
      assert.deepEqual(by.filter((m) => m === RUNTIME.rulingModel).length, 2);
      assert.ok(by.length > 2);
      assert.deepEqual(by.filter((m) => m !== RUNTIME.rulingModel)
        .filter((m) => m !== own), []);
    });
}

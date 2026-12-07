import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { measure } from './run-costs.mjs';

function run(dir, name, role, artifact, cost, ended = true) {
  const start = { kind: 'start', at: 't', system: `# ${role}\n\nBody.`,
    task: `You have a task.\n\nclient: demo\nstep: start\n`
      + `artifact: ${artifact}\nversion: 1\n`, model: 'm', tools: [],
    skills: [], limits: {} };
  const end = { kind: 'end', at: 't', state: 'done', reason: 'x',
    turns: 1, usage: {}, costMicros: cost, packFilesRead: [], seconds: 1 };
  fs.writeFileSync(path.join(dir, name), [start, ...(ended ? [end] : [])]
    .map((e) => JSON.stringify(e)).join('\n') + '\n');
}

test('costs by role, document and stage from a made-up folder', () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'runcosts-'));
  const dir = path.join(folder, 'pilot', 'runs');
  fs.mkdirSync(dir, { recursive: true });
  run(dir, 'a.1.jsonl', 'Account Manager', 'agency-recommendation', 2_000_000);
  run(dir, 'b.1.jsonl', 'Account Manager', 'client-brief', 1_000_000);
  run(dir, 'c.1.jsonl', 'Copywriter', 'content-calendar', 500_000);
  run(dir, 'd.1.jsonl', 'Copywriter', 'content-calendar', 0, false);
  fs.writeFileSync(path.join(dir, 'e.1.jsonl'), 'not json\n');
  const m = measure(folder);
  assert.equal(m.runs, 4);
  assert.equal(m.open, 1);
  assert.equal(m.totalMicros, 3_500_000);
  assert.deepEqual(m.byRole.map((r) => [r.name, r.cost]),
    [['Account Manager', 3_000_000], ['Copywriter', 500_000]]);
  assert.equal(m.byDocument.find((r) => r.name === 'content-calendar').runs,
    2);
  assert.ok(m.byStage.length >= 2);
  assert.equal(m.byStage.reduce((n, r) => n + r.cost, 0), 3_500_000);
});

test('an empty or missing folder costs nothing', () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'runcosts-'));
  assert.deepEqual(measure(folder).totalMicros, 0);
});

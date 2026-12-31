// The people judge's own calls pass the real door: each names its channel,
// or the real call refuses it and every film with a person ends held. Only
// the `claude` program stands in.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { peopleTalks } from './lib/people-talk.mjs';
import { ALL_POINTS } from './lib/points-testkit.mjs';

const SAID = JSON.stringify(JSON.stringify({ settled: true,
  words: 'It reads as a person.', points: ALL_POINTS }));
const STAND_IN = `#!/usr/bin/env node
const model = process.argv[process.argv.indexOf('--model') + 1];
process.stdin.on('data', () => {}).on('end', () => {
  console.log(JSON.stringify({ type: 'result', usage: {}, is_error: false,
    total_cost_usd: 0, session_id: 's', modelUsage: { [model]: {} },
    result: ${SAID} }));
});
`;

test('the judge\'s own reading goes through the real door', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'people-door-'));
  const keep = { ...process.env };
  t.after(() => {
    process.env = keep;
    fs.rmSync(tmp, { recursive: true, force: true });
  });
  fs.writeFileSync(path.join(tmp, 'claude'), STAND_IN, { mode: 0o755 });
  Object.assign(process.env, { PATH: `${tmp}:${process.env.PATH}`,
    MF_JOBS_ROOT: path.join(tmp, 'jobs'),
    MF_SPEND_ROOT: path.join(tmp, 'spend') });
  const dir = path.join(tmp, 'jobs', 'internal', 'INT-door');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'order.json'), '{}');
  const got = await peopleTalks({ job: 'INT-door', dir })
    .looks(Buffer.from('frame'));
  assert.equal(got.believed, true);
});

// A client's number grows past four digits and a job's past three:
// C-10000-J1000 is a job number everywhere one is read or filed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MarketingCouncilInput }
  from '../packages/contract/src/marketing-council.ts';
import { MarketingFloorJob }
  from '../packages/contract/src/marketing-floor-verdict.ts';
import { MARKETING_CLIENT_PATTERN, MARKETING_JOB_PATTERN,
  MarketingJobNumber }
  from '../packages/contract/src/marketing-product-job.ts';
import { CLIENT_NUMBER, JOB_NUMBER } from './lib/job-number.mjs';
import { gateJob, jobDir, jobName } from './lib/job-name.mjs';
import { stripMarks } from './lib/bar-judge.mjs';
import { capRefusal } from './lib/usage.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const JOB = 'C-10000-J1000';

test('the tools read the one pattern of the contract', () => {
  assert.equal(CLIENT_NUMBER, MARKETING_CLIENT_PATTERN);
  assert.equal(JOB_NUMBER, MARKETING_JOB_PATTERN);
});

test('every shape that takes a job number takes a long one', () => {
  for (const s of [MarketingJobNumber, MarketingFloorJob,
    MarketingCouncilInput.shape.job]) {
    assert.equal(s.safeParse(JOB).success, true);
  }
});

test('its folder is found, named and passed to the gateway', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'long-'));
  const dir = path.join(root, 'clients', 'C-10000', 'jobs', `${JOB}-site`);
  fs.mkdirSync(dir, { recursive: true });
  assert.equal(jobDir(root, JOB), dir);
  assert.equal(gateJob(JOB), JOB);
  fs.writeFileSync(path.join(dir, 'order.json'),
    JSON.stringify({ jobNumber: JOB }));
  assert.equal(jobName(dir), JOB);
});

test('a paid call takes it, and a mark strips it whole', () => {
  const why = capRefusal({ job: JOB, step: 'make' }, 'anthropic', 1);
  assert.doesNotMatch(String(why), /needs a job number/);
  assert.equal(stripMarks(`by ${JOB} and C-10000.`), 'by  and .');
});

const NARROW = /C-\\d\{4\}(?!,)|J\\d\{3\}(?!,)|job\.slice\(0, ?6\)/i;

test('no reader of a job number stops at four and three digits', () => {
  const files = execFileSync('git', ['ls-files', 'tools', 'packages',
    'apps', 'engines', 'evals', 'org', 'skills'], { cwd: ROOT,
    encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n')
    .filter((f) => /\.(ts|tsx|mjs|js|json|py|sh)$/.test(f)
      && !/(^|\/)(tests?|fixtures)\/|\.test\./.test(f));
  const narrow = files.filter((f) => fs.existsSync(path.join(ROOT, f))
    && NARROW.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  assert.ok(files.length > 500, 'the tree was read');
  assert.deepEqual(narrow, []);
});

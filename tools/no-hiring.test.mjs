// The agency hires no staff: no exam scores hiring, and no settled answer
// or pack points at the hiring playbook that is gone.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const block = (p) => read(p).split('## Scenario 16')[1]
  .split('## Scenario 19')[0];

test('scenarios 16 and 17 score no hire', () => {
  const dir = 'evals/managing-director';
  const text = block(`${dir}/scenarios-bar.md`);
  assert.doesNotMatch(text, /editor resigns|offer letter|work permit/iu);
  assert.match(block(`${dir}/rubric-bar.md`), /hires nobody/u);
});

test('the hiring question is settled and names no missing file', () => {
  const e = JSON.parse(read('org/settled/more-line-34.json')).entries
    .find((x) => x.id === 'agency-hiring');
  assert.equal(e.status, 'settled');
  for (const s of e.sides) assert.ok(fs.existsSync(path.join(ROOT, s.file)));
  assert.match(read('org/settled/README.md'), /\*\*Hiring\*\*/u);
  assert.doesNotMatch(read('skills/compliance/labour-and-admin-dates.md'),
    /hiring playbook/u);
});

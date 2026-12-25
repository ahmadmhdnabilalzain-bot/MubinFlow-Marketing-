// The starter sites are the one thing of the old pool a tool still runs
// (LEDGER 5dt): its names match the folders, and nothing else can be
// asked for.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIR = path.join(ROOT, 'skills/web-developer/templates');

test('the seed source gives starter code and nothing else', async () => {
  const { workspaceStarters } = await import(
    '../packages/host-prod/src/workspace-part.ts');
  const src = workspaceStarters(ROOT);
  for (const from of ['web-developer/templates/spatial-starter',
    'starters/../library', 'website-guide/x', 'starters']) {
    assert.equal(src.files(from), null, from);
  }
  const got = src.files('starters/spatial-starter');
  assert.ok(got.length > 0);
  assert.deepEqual(got.filter((f) => f.rel.endsWith('.md')), []);
});

test('the tool names every starter folder', async () => {
  const { MARKETING_TOOLS } = await import(
    '../packages/contract/src/marketing-tools.ts');
  const names = fs.readdirSync(DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory()).map((e) => e.name);
  const said = MARKETING_TOOLS.site_workspace.description;
  assert.deepEqual(names.filter((n) => !said.includes(n)), []);
});

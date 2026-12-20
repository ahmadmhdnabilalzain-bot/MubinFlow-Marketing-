// The owner's scoped lift for the door A/B (LEDGER 4vh): the judge opens
// for tools/door-ab.mjs runs only, as 4va's pool-exam scope does. The
// scope comes from code (withScope), opens only on a valid entry whose
// ledger item quotes the owner, and opens nothing else.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertJudgingOpen, currentScope, judgingHeld, liftRecorded,
  SCOPES, scopeOpen, withScope } from './lib/judging-hold.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.join(here, '..');
const ENTRY = { scope: 'door-ab', lifted_by: 'owner', date: '2026-12-20',
  ledger: '4vh' };
const QUOTED = '- **4vh** (2026-12-20) Owner: "Do for these websites".\n';

/** A repository folder with a hold file and a LEDGER.md. */
function repo(entries, ledger = QUOTED) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dab-'));
  fs.mkdirSync(path.join(d, 'org'));
  fs.writeFileSync(path.join(d, 'org', 'judging-hold.json'),
    JSON.stringify({ held: true, needs: ['4og'], scopes: entries }));
  fs.writeFileSync(path.join(d, 'LEDGER.md'), ledger);
  return d;
}

test('4vh: the real hold file names the door-ab scope and stays held',
  () => {
    const real = JSON.parse(fs.readFileSync(path.join(REPO, 'org',
      'judging-hold.json'), 'utf8'));
    assert.equal(real.held, true);
    assert.deepEqual(real.scopes.find((s) => s.scope === 'door-ab'),
      ENTRY);
    assert.ok(SCOPES.includes('door-ab'));
    assert.equal(judgingHeld(), true, 'the hold itself is unchanged');
  });

test('4vh: the ledger item 4vh quotes the owner on one line', () => {
  assert.equal(liftRecorded({ liftedBy: '4vh' }, REPO), true);
});

test('4vh: door-ab opens only inside withScope("door-ab")', async () => {
  delete process.env.MF_JUDGING_HOLD_FILE;
  const d = repo([ENTRY]);
  assert.equal(currentScope(), undefined);
  assert.equal(scopeOpen(undefined, d), false, 'no scope: shut');
  assert.equal(scopeOpen('door-ab', d), true, 'a named scope with an '
    + 'entry opens');
  await withScope('door-ab', async () => {
    assert.equal(currentScope(), 'door-ab');
    assert.equal(scopeOpen(undefined, d), true);
    await Promise.resolve();
    assert.equal(scopeOpen(undefined, d), true, 'after an await');
  });
  assert.equal(scopeOpen(undefined, d), false, 'shut again outside');
});

test('4vh: no other scope, no flag and no variable opens it', async () => {
  const d = repo([ENTRY]);
  process.env.MF_JUDGING_SCOPE = 'door-ab';
  try {
    for (const s of ['pool-exam', 'gen-loop', 'everything', '', 7]) {
      await withScope(s, () => assert.equal(scopeOpen(undefined, d),
        false, String(s)));
    }
    assert.equal(scopeOpen(undefined, d), false);
  } finally { delete process.env.MF_JUDGING_SCOPE; }
});

test('4vh: an entry whose ledger item does not quote the owner, or '
  + 'that is not the owner\'s, opens nothing', async () => {
  const cases = [
    repo([ENTRY], '- **4vh** (2026-12-20) the lead decided it.\n'),
    repo([{ ...ENTRY, ledger: '4va' }], QUOTED),
    repo([{ ...ENTRY, lifted_by: 'lead' }]),
    repo([{ ...ENTRY, date: '' }]),
    repo([]),
  ];
  for (const d of cases) {
    await withScope('door-ab', () => assert.equal(scopeOpen(undefined, d),
      false, d));
  }
});

test('4vh: a pool-exam entry alone does not open door-ab', async () => {
  const d = repo([{ ...ENTRY, scope: 'pool-exam', ledger: '4vh' }]);
  await withScope('door-ab', () => assert.equal(scopeOpen(undefined, d),
    false));
});

test('4vh: the judge refuses outside the scope with the real hold', () => {
  delete process.env.MF_JUDGING_HOLD_FILE;
  assert.throws(() => assertJudgingOpen('the door A/B judge'),
    /judging is held by the owner/);
});

test('4vh: withScope("door-ab") is called by tools/door-ab.mjs only',
  () => {
    const hits = [];
    const walk = (d) => { for (const e of fs.readdirSync(d,
      { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(mjs|ts|js)$/.test(e.name) && !/\.test\./.test(e.name)
        && /withScope\(\s*["']door-ab["']/.test(fs.readFileSync(p, 'utf8'))) {
        hits.push(path.relative(REPO, p));
      }
    } };
    walk(here); walk(path.join(REPO, 'packages'));
    assert.deepEqual(hits, ['tools/door-ab.mjs']);
  });

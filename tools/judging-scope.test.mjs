// The owner's scoped lift (LEDGER 4vr): the judge opens for the Arabic
// gate run only. The scope comes from code (withScope), opens only on a
// valid entry whose ledger item quotes the owner, and opens nothing
// else; the gen-loop review stays held. The pool exam's lift (4va) went
// out with its tool (5dt).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { judgingHeld, assertJudgingOpen, scopeOpen, withScope,
  judgingOpenHere, currentScope } from './lib/judging-hold.mjs';
import { reviewHeld, loopConfig } from './lib/gen-loop-config.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const REAL = path.join(here, '..', 'org', 'judging-hold.json');
const ENTRY = { scope: 'arabic-gate', lifted_by: 'owner',
  date: '2026-12-20', ledger: '4vr' };
const UNLISTED = /not on the judged-run list .4wq.: scope pool-exam/;
const HELD = (scopes) => ({ held: true, needs: ['4og'], scopes });

function file(obj) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'js-'));
  const f = path.join(d, 'hold.json');
  fs.writeFileSync(f, JSON.stringify(obj));
  return f;
}

async function using(obj, fn) {
  const was = process.env.MF_JUDGING_HOLD_FILE;
  process.env.MF_JUDGING_HOLD_FILE = file(obj);
  try { return await fn(); } finally {
    if (was === undefined) delete process.env.MF_JUDGING_HOLD_FILE;
    else process.env.MF_JUDGING_HOLD_FILE = was;
  }
}

test('4va: the real hold file keeps held, and no exam lift', () => {
  const real = JSON.parse(fs.readFileSync(REAL, 'utf8'));
  assert.equal(real.held, true);
  assert.deepEqual(real.scopes, [ENTRY]);
  assert.equal(judgingHeld(), true, 'the hold itself is unchanged');
});

test('4va: a pool exam run is held like any other', () => {
  delete process.env.MF_JUDGING_HOLD_FILE;
  return withScope('pool-exam', () => {
    assert.equal(scopeOpen(), false);
    assert.throws(() => assertJudgingOpen('a judge'), UNLISTED);
  });
});

test('4vr: the gate scope opens the judge and the review', async () => {
  delete process.env.MF_JUDGING_HOLD_FILE;
  await withScope('arabic-gate', async () => {
    assert.equal(currentScope(), 'arabic-gate');
    assert.equal(scopeOpen(), true);
    assert.equal(judgingOpenHere(), true);
    assert.doesNotThrow(() => assertJudgingOpen('the blind bar test'));
    await Promise.resolve();
    assert.doesNotThrow(() => assertJudgingOpen('after an await'));
  });
});

test('4va: it opens nothing outside withScope', () => {
  delete process.env.MF_JUDGING_HOLD_FILE;
  assert.equal(currentScope(), undefined);
  assert.equal(scopeOpen(), false);
  assert.equal(judgingOpenHere(), false);
  assert.throws(() => assertJudgingOpen('a judge'),
    /judging is held by the owner/);
});

test('4va: no env var or flag names a scope', () => {
  process.env.MF_JUDGING_SCOPE = 'arabic-gate';
  process.env.MF_USAGE_SCOPE = 'arabic-gate';
  try {
    delete process.env.MF_JUDGING_HOLD_FILE;
    assert.equal(scopeOpen(), false);
    assert.throws(() => assertJudgingOpen('x'), /held by the owner/);
  } finally {
    delete process.env.MF_JUDGING_SCOPE; delete process.env.MF_USAGE_SCOPE;
  }
});

test('4va: an entry whose ledger item does not quote the owner opens '
  + 'nothing', async () => {
  for (const ledger of ['4mh', '9zz', '', 7, undefined]) {
    await using(HELD([{ ...ENTRY, ledger }]), () => withScope('arabic-gate',
      () => {
        assert.equal(scopeOpen(), false, String(ledger));
        assert.throws(() => assertJudgingOpen('x'), /held by the owner/);
      }));
  }
});

test('4va: an invalid entry opens nothing', async () => {
  const bad = [{ ...ENTRY, lifted_by: 'lead' }, { ...ENTRY, date: '' },
    { ...ENTRY, scope: 'arabic-gate-2' }, null, 'arabic-gate'];
  for (const e of bad) {
    await using(HELD([e]), () => withScope('arabic-gate',
      () => assert.equal(scopeOpen(), false, JSON.stringify(e))));
  }
  await using({ held: true, needs: ['4og'] }, () => withScope(
    'arabic-gate', () => assert.equal(scopeOpen(), false)));
});

test('4va: an unknown scope opens nothing, even with an entry', async () => {
  await using(HELD([{ ...ENTRY, scope: 'gen-loop' },
    { ...ENTRY, scope: 'everything' }]), async () => {
    for (const s of ['gen-loop', 'everything', '', undefined, 7]) {
      await withScope(s, () => {
        assert.equal(scopeOpen(), false, String(s));
        assert.throws(() => assertJudgingOpen('x'), /held by the owner/);
      });
    }
  });
});

test('4va: an unreadable hold file opens no scope', async () => {
  const was = process.env.MF_JUDGING_HOLD_FILE;
  process.env.MF_JUDGING_HOLD_FILE = path.join(here, 'fixtures', 'no.json');
  try {
    await withScope('arabic-gate', () => assert.equal(scopeOpen(), false));
  } finally {
    if (was === undefined) delete process.env.MF_JUDGING_HOLD_FILE;
    else process.env.MF_JUDGING_HOLD_FILE = was;
  }
});

test('4va: the gen-loop review stays held under a lifted scope', () => {
  const src = fs.readFileSync(path.join(here, 'lib',
    'gen-loop-config.mjs'), 'utf8');
  assert.doesNotMatch(src, /judging-hold|scopeOpen|withScope/);
  assert.equal(reviewHeld({}), true);
  assert.equal(reviewHeld(loopConfig()), true);
  return withScope('arabic-gate', () => {
    assert.equal(reviewHeld(loopConfig()), true);
  });
});

test('4va: withScope is called by the two scoped tools only', () => {
  const hits = [];
  const walk = (d) => { for (const e of fs.readdirSync(d,
    { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(mjs|ts|js)$/.test(e.name) && !/\.test\./.test(e.name)
      && /\bwithScope\(/.test(fs.readFileSync(p, 'utf8'))) {
      hits.push(path.relative(path.join(here, '..'), p));
    }
  } };
  walk(here); walk(path.join(here, '..', 'packages'));
  assert.deepEqual(hits.filter((h) => h !== 'tools/lib/judging-hold.mjs')
    .sort(), ['tools/arabic-gate.mjs', 'tools/claude-seat.mjs']);
});

/** A copy of the hold module with `from` replaced by `to`, loaded
 * beside it (it imports its neighbours); removed after. */
async function planted(from, to) {
  const src = fs.readFileSync(path.join(here, 'lib', 'judging-hold.mjs'),
    'utf8');
  assert.ok(src.includes(from), `the code to break is there: ${from}`);
  const f = path.join(here, 'lib',
    `judging-hold.planted-${process.pid}.mjs`);
  fs.writeFileSync(f, src.replace(from, to));
  try { return await import(`${f}?${Date.now()}`); } finally {
    fs.rmSync(f, { force: true });
  }
}

test('4va: planted break: no ledger quote check opens the scope, and '
  + 'this suite sees it', async () => {
  const m = await planted('return !!e && liftRecorded({ liftedBy: '
    + 'e.ledger }, root);', 'return !!e;');
  await using(HELD([{ ...ENTRY, ledger: '4mh' }]), async () => {
    assert.equal(scopeOpen('arabic-gate'), false, 'the real check');
    assert.equal(m.scopeOpen('arabic-gate'), true, 'the planted break '
      + 'is caught by the same case as the test above');
  });
});

test('4va: planted break: a scope check that ignores the scope '
  + 'opens outside withScope, and this suite sees it', async () => {
  const m = await planted("if (scopeOpen(currentScope(), ROOT)) return;",
    "if (true) return;");
  delete process.env.MF_JUDGING_HOLD_FILE;
  assert.throws(() => assertJudgingOpen('a judge'), /held by the owner/);
  assert.doesNotThrow(() => m.assertJudgingOpen('a judge'));
});

test('4va: planted break: an unknown scope name opens once the known '
  + 'list is dropped, and this suite sees it', async () => {
  const m = await planted('|| !SCOPES.includes(scope)', '');
  await using(HELD([{ ...ENTRY, scope: 'gen-loop' }]), () => {
    assert.equal(scopeOpen('gen-loop'), false);
    assert.equal(m.scopeOpen('gen-loop'), true);
  });
});

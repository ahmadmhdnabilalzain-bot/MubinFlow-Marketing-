// The owner's judging hold (LEDGER 4oj, 4ok) is enforced in code: the
// real file is held, ensureReferences and picture-fit refuse while
// held, and the gate opens only for an open file given to tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { judgingHeld, assertJudgingOpen }
  from './lib/judging-hold.mjs';
import { ensureReferences } from './lib/ensure-references.mjs';
import { pictureFit } from './lib/picture-fit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const HELD = path.join(here, 'fixtures', 'judging-held.json');
const OPEN = path.join(here, 'fixtures', 'judging-open.json');
const HOLD = /judging is held by the owner \(4oj, 4ok\)/;

async function withFile(file, fn) {
  const was = process.env.MF_JUDGING_HOLD_FILE;
  if (file) process.env.MF_JUDGING_HOLD_FILE = file;
  else delete process.env.MF_JUDGING_HOLD_FILE;
  try { return await fn(); } finally {
    if (was === undefined) delete process.env.MF_JUDGING_HOLD_FILE;
    else process.env.MF_JUDGING_HOLD_FILE = was;
  }
}

test('4ok: the real hold file is held, with both ledger items', () => {
  const real = JSON.parse(fs.readFileSync(path.join(here, '..', 'org',
    'judging-hold.json'), 'utf8'));
  assert.equal(real.held, true);
  assert.deepEqual(real.ledger, ['4oj', '4ok']);
});

test('4ok: with no override the real run is held', async () => {
  assert.equal(await withFile(null, () => judgingHeld()), true);
  await withFile(null, () => assert.throws(
    () => assertJudgingOpen('a judge'), HOLD));
});

test('4ok: an unreadable hold file counts as held', async () => {
  await withFile(path.join(here, 'fixtures', 'none.json'), () =>
    assert.equal(judgingHeld(), true));
});

test('4ok: ensureReferences throws when held', async () => {
  await withFile(HELD, () => assert.rejects(
    ensureReferences({ pack: [] }), HOLD));
});

test('4ok: picture-fit throws when held, before any model call', async () => {
  let asked = 0;
  await withFile(HELD, () => assert.rejects(pictureFit({ business: 'b',
    copy: 'c', files: ['x.png'], ask: async () => { asked++; } }), HOLD));
  assert.equal(asked, 0);
});

test('4ok: with an open fixture the gate does not throw', async () => {
  await withFile(OPEN, async () => {
    assert.equal(judgingHeld(), false);
    assert.doesNotThrow(() => assertJudgingOpen('a judge'));
    assert.deepEqual(await ensureReferences({ pack: [] }), []);
    const rows = await pictureFit({ business: 'b', copy: 'c',
      files: ['x.png'], ask: async () => 'FIT: yes\nREASON: ok' });
    assert.equal(rows[0].fits, true);
  });
});

test('4ok: ensureReferences keeps its gate call', () => {
  const src = fs.readFileSync(path.join(here, 'lib',
    'ensure-references.mjs'), 'utf8');
  const body = src.slice(src.indexOf('export async function '
    + 'ensureReferences'));
  assert.match(body.slice(0, 200), /assertJudgingOpen\(/);
});

function tmp(name, obj) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'jh-'));
  const f = path.join(d, name);
  fs.writeFileSync(f, JSON.stringify(obj));
  return f;
}

async function withMap(hold, map, fn) {
  const was = process.env.MF_JUDGING_MAP_FILE;
  process.env.MF_JUDGING_MAP_FILE = tmp('map.json', map);
  try { return await withFile(tmp('hold.json', hold), fn); } finally {
    if (was === undefined) delete process.env.MF_JUDGING_MAP_FILE;
    else process.env.MF_JUDGING_MAP_FILE = was;
  }
}

const row = (id, grade) => ({ id, class: 'rule', grade });

test('4oq: real hold file lists the rules it needs', () => {
  const real = JSON.parse(fs.readFileSync(path.join(here, '..', 'org',
    'judging-hold.json'), 'utf8'));
  assert.deepEqual(real.needs, ['4og', '4oh', '4oi', '4ol', '4on',
    '4op', '4oq', '4or', '4os', '4ou', '4ov', '4ox', '4oy', '4oz']);
});

test('4oq: held:false with an unproven need stays held, names it', () =>
  withMap({ held: false, needs: ['4aa', '4bb'] },
    [row('4aa', 'enforced'), row('4bb', 'partial')], () => {
      assert.equal(judgingHeld(), true);
      assert.throws(() => assertJudgingOpen('a judge'),
        /rules still unproven: 4bb$/);
    }));

test('4oq: a need absent from the map counts as unproven', () =>
  withMap({ held: false, needs: ['4zz'] }, [], () => {
    assert.equal(judgingHeld(), true);
    assert.throws(() => assertJudgingOpen('x'), /unproven: 4zz/);
  }));

test('4oq: held:false with every need enforced is open', () =>
  withMap({ held: false, needs: ['4aa', '4bb'] },
    [row('4aa', 'enforced'), row('4bb', 'enforced')], () => {
      assert.equal(judgingHeld(), false);
      assert.doesNotThrow(() => assertJudgingOpen('a judge'));
    }));

test('4oq: held:false with no needs list stays held', () =>
  withMap({ held: false }, [row('4aa', 'enforced')], () => {
    assert.equal(judgingHeld(), true);
    assert.throws(() => assertJudgingOpen('x'), HOLD);
  }));

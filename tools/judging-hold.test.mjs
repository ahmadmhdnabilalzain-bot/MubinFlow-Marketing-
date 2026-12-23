// The owner's judging hold (LEDGER 4oj, 4ok) is enforced in code: the
// real file is held, ensureReferences and picture-fit refuse while
// held, and the gate opens only for an open file given to tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { judgingHeld, assertJudgingOpen }
  from './lib/judging-hold.mjs';
import { withUsage, writeOrderId } from './lib/usage.mjs';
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

const BOTH = [row('4aa', 'enforced'), row('4bb', 'enforced')];

test('4oq: every need enforced and an owner lift recorded is open', () =>
  withMap({ held: false, needs: ['4aa', '4bb'], liftedBy: '4oj' },
    BOTH, () => {
      assert.equal(judgingHeld(), false);
      assert.doesNotThrow(() => assertJudgingOpen('a judge'));
    }));

test('4ol: every need enforced but no liftedBy stays held', () =>
  withMap({ held: true, needs: ['4aa', '4bb'] }, BOTH, () => {
    assert.equal(judgingHeld(), true);
    assert.throws(() => assertJudgingOpen('a judge'), /liftedBy/);
  }));

test('4ol: a liftedBy naming no LEDGER item, or one with no owner '
  + 'quote, stays held', async () => {
  for (const liftedBy of ['9zz', '4mh', '', 7]) {
    await withMap({ held: false, needs: ['4aa'], liftedBy },
      [row('4aa', 'enforced')], () => assert.equal(judgingHeld(), true,
        String(liftedBy)));
  }
});

test('4ol: the real hold file is not lifted by map grades alone', () => {
  const real = JSON.parse(fs.readFileSync(path.join(here, '..', 'org',
    'judging-hold.json'), 'utf8'));
  assert.equal(real.liftedBy, undefined);
});

test('4oq: held:false with no needs list stays held', () =>
  withMap({ held: false }, [row('4aa', 'enforced')], () => {
    assert.equal(judgingHeld(), true);
    assert.throws(() => assertJudgingOpen('x'), HOLD);
  }));

// Order lift: the owner lifts the hold for one named order.
const LIFT = (order, over = {}) => ({ order, lifted_by: 'owner',
  date: '2026-12-18', ledger: 'test', ...over });

/** A jobs root with one job per order id; runs `fn` as each job. */
function jobFor(order) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'jh-jobs-'));
  const dir = path.join(root, 'internal', 'INT-t');
  fs.mkdirSync(dir, { recursive: true });
  if (order) writeOrderId(dir, order);
  return { dir };
}

const asOrder = (order, fn) => withUsage(jobFor(order), fn);
const held = (allow) => ({ held: true, needs: [], allow });
const judge = () => assertJudgingOpen('a judge');

test('allow: shipped hold is held; every allow entry is the owner\'s '
  + 'and named in the ledger', () => {
  const real = JSON.parse(fs.readFileSync(path.join(here, '..', 'org',
    'judging-hold.json'), 'utf8'));
  assert.equal(real.held, true);
  assert.ok(Array.isArray(real.allow));
  const ledger = fs.readFileSync(path.join(here, '..', 'LEDGER.md'),
    'utf8').split(/^(?=- \*\*)/m);
  for (const e of real.allow) {
    assert.equal(e.lifted_by, 'owner');
    assert.match(e.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(typeof e.ledger, 'string');
    const item = ledger.find((t) => t.startsWith(`- **${e.ledger}**`));
    assert.ok(item, `LEDGER.md has no item ${e.ledger}`);
    assert.ok(item.includes(e.order),
      `ledger ${e.ledger} does not name order ${e.order}`);
  }
});

test('allow: allow empty refuses every order, names the order', () =>
  withFile(tmp('h.json', held([])), () => asOrder('order-a', () => {
    assert.throws(judge, /order order-a is not lifted; only the owner/);
    assert.throws(judge, HOLD);
  })));

test('allow: allow A judges A, refuses B and a run with no order', () =>
  withFile(tmp('h.json', held([LIFT('order-a')])), async () => {
    await asOrder('order-a', () => assert.doesNotThrow(judge));
    await asOrder('order-b', () => assert.throws(judge, /order-b/));
    await asOrder(null, () => assert.throws(judge, /no order named/));
    assert.throws(judge, /no order named/);
  }));

test('allow: an order only the environment names is not an order', () =>
  withFile(tmp('h.json', held([LIFT('order-a')])), async () => {
    const was = process.env.MF_USAGE_ORDER;
    process.env.MF_USAGE_ORDER = 'order-a';
    try { await asOrder(null, () => assert.throws(judge, HOLD)); }
    finally {
      if (was === undefined) delete process.env.MF_USAGE_ORDER;
      else process.env.MF_USAGE_ORDER = was;
    }
  }));

test('allow: a malformed allow entry opens nothing', async () => {
  const bad = [LIFT('order-a', { lifted_by: 'lead' }),
    LIFT('order-a', { lifted_by: undefined }),
    LIFT('order-a', { date: '' }), LIFT('order-a', { ledger: undefined }),
    LIFT('Order A'), 'order-a', null, LIFT(undefined)];
  for (const e of bad) {
    await withFile(tmp('h.json', held([e])), () =>
      asOrder('order-a', () => assert.throws(judge, HOLD)));
  }
  await withFile(tmp('h.json', { held: true, needs: [], allow: 'order-a' }),
    () => asOrder('order-a', () => assert.throws(judge, HOLD)));
});

test('allow: allow does not open a file that is not held', () =>
  withMap({ held: false, needs: ['4zz'], allow: [LIFT('order-a')] }, [],
    () => asOrder('order-a', () => assert.throws(judge, /unproven: 4zz/))));

test('allow: ensureReferences and picture-fit follow allow', () =>
  withFile(tmp('h.json', held([LIFT('order-a')])), async () => {
    await asOrder('order-a', async () => {
      assert.deepEqual(await ensureReferences({ pack: [] }), []);
      const r = await pictureFit({ business: 'b', copy: 'c',
        files: ['x.png'], ask: async () => 'FIT: yes\nREASON: ok' });
      assert.equal(r[0].fits, true);
    });
    let asked = 0;
    await asOrder('order-b', () => assert.rejects(ensureReferences(
      { pack: [] }), /order-b/));
    await asOrder('order-b', () => assert.rejects(pictureFit({
      business: 'b', copy: 'c', files: ['x.png'],
      ask: async () => { asked++; } }), /order-b/));
    assert.equal(asked, 0);
  }));

test('allow: open-hold-for-tests still opens judging', () => {
  const r = spawnSync(process.execPath, ['--input-type=module', '-e',
    'import "./tools/lib/open-hold-for-tests.mjs";'
    + 'import { assertJudgingOpen } from "./tools/lib/judging-hold.mjs";'
    + 'assertJudgingOpen("x");'], { cwd: path.join(here, '..'),
    encoding: 'utf8', env: { ...process.env, MF_USAGE_JOB: '' } });
  assert.equal(r.status, 0, r.stderr);
});

test('4qp: held:true opens for any order once every need is enforced '
  + 'and the owner lift is recorded',
() => withMap({ held: true, needs: ['4aa', '4bb'], liftedBy: '4oj' },
    [row('4aa', 'enforced'), row('4bb', 'enforced')], () => {
      assert.equal(judgingHeld(), false);
      assert.doesNotThrow(() => assertJudgingOpen('a judge', 'order-z'));
      assert.doesNotThrow(() => assertJudgingOpen('a judge', null));
    }));

test('4qp: held:true stays held while a need is unproven or empty', () => {
  withMap({ held: true, needs: ['4aa', '4bb'] },
    [row('4aa', 'enforced'), row('4bb', 'partial')], () => {
      assert.equal(judgingHeld(), true);
    });
  withMap({ held: true, needs: [] }, [], () => {
    assert.equal(judgingHeld(), true);
  });
});

// The lead's two answers of the eye: (A) a line stops only with place,
// sighting and its own test, confirmed by a fresh second look; (B) the
// whole, beside case sheets, judged cheapest by two fresh readers.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONFIRM_SYSTEM, WHOLE_SYSTEM, judgeEye }
  from './lib/cheap-look/judge.mjs';
import { readList } from './lib/cheap-look/list.mjs';

const ids = readList().map((l) => l.id);
const seen = { where: 'top', seen: 'three equal cards', how: 'no order' };
const pictures = [{ view: 'desktop', name: 'w.jpg', bytes: Buffer.from('w') }];
const sheets = [1, 2].map((n) => ({ name: `case${n}.jpg`,
  bytes: Buffer.from(`s${n}`) }));
const UNSEEN = /^C(9[5-9]|10[0-7]|100|61|7[2-9]|8[0-2]|11[89])$/;
const linesSay = (broken) => JSON.stringify({ clear: ids.filter((i) => !(
  i in broken) && !UNSEEN.test(i)), unseen: ids.filter((i) => UNSEEN.test(i)
  && !(i in broken)), absent: [], broken });
function ask({ broken = {}, agree = Object.keys(broken), apart = 'none',
  log = [] }) {
  return async (r) => {
    log.push(r.system);
    if (r.system === CONFIRM_SYSTEM) {
      return { text: JSON.stringify({ agree }), costUsd: 0 };
    }
    if (r.system === WHOLE_SYSTEM) {
      const mine = r.files.findIndex((f) => f.bytes.toString() === 'w');
      return { text: JSON.stringify({ cheapest: 'ABC'[mine], apart,
        why: ['flat tiles'] }), costUsd: 0 };
    }
    return { text: linesSay(broken), costUsd: 0 };
  };
}
const run = (o) => judgeEye({ ask: ask(o), pictures, sheetPictures: sheets });

test('a hit without what is seen and how is a remark, not a stop',
  async () => {
    const got = await run({ broken: { C10: { where: 'top' } } });
    assert.equal(got.ok, true);
    assert.deepEqual(got.remarks.map((r) => r.id), ['C10']);
  });

test('a full hit stops only when the second look agrees', async () => {
  const stopped = await run({ broken: { C10: seen } });
  assert.deepEqual(stopped.broken.map((b) => b.id), ['C10']);
  const log = [];
  const let_ = await run({ broken: { C10: seen }, agree: [], log });
  assert.equal(let_.ok, true);
  assert.ok(log.includes(CONFIRM_SYSTEM));
});

test('two fresh readers finding it clearly below the cases stop it',
  async () => {
    const got = await run({ apart: 'clear' });
    assert.equal(got.ok, false);
    assert.match(got.faults.join(' '), /below the cases.*flat tiles/);
    assert.equal((await run({ apart: 'slight' })).ok, true);
  });

test('without case sheets the whole cannot be judged: refused', async () => {
  const got = await judgeEye({ ask: ask({}), pictures, sheetPictures: [] });
  assert.equal(got.ok, false);
  assert.match(got.faults.join(' '), /no case sheet/);
});

test('a piece is never put beside a sheet of its own site', async () => {
  const own = sheets.map((s) => ({ ...s, site: 'mine' }));
  const other = [1, 2].map((n) => ({ name: `o${n}.jpg`, site: `other${n}`,
    bytes: Buffer.from(`o${n}`) }));
  const used = [];
  const base = ask({});
  await judgeEye({ pictures, site: 'mine', sheetPictures: [...own, ...other],
    ask: async (r) => {
      if (r.system === WHOLE_SYSTEM) {
        used.push(...r.files.map((f) => f.bytes.toString()));
      }
      return base(r);
    } });
  assert.deepEqual([...new Set(used)].sort(), ['o1', 'o2', 'w']);
  const none = await judgeEye({ ask: base, pictures, site: 'mine',
    sheetPictures: own });
  assert.match(none.faults.join(' '), /no case sheet/);
});

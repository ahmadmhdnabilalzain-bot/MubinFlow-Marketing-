// A change held on a kept file that cannot be read has its row and alarm,
// and moves again: when the file reads, and when a person releases it.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { marketingAnswerAlarm, marketingMemoryStore } = await import(
  '../packages/marketing/src/marketing/index.ts');
const { rig, stub, act } = await import(
  '../packages/worker-service/tests/social-order-kit.ts');

const WHY = 'unreadable: the kept film file /x/p1-voice-cast.json';
const row = { order: 'J-1', matter: 'social-kept:p1', why: WHY,
  at: '2026-12-21T08:00:00Z', clock: true, to: 'account-manager' };

async function world() {
  const s = stub({}, { count: 1 });
  const file = { broken: true };
  const released = [];
  let changes = 0;
  s.ports.revise = async (_c, _o, p) => {
    changes += 1;
    return file.broken
      ? { ...p, film: { unprepared: true, error: WHY, rows: [row] } }
      : { ...p, film: undefined, caption: { en: 'warmer', ar: 'أدفأ' } };
  };
  s.ports.release = async (_c, _o, said) => released.push(said);
  const r = rig(s);
  const store = marketingMemoryStore();
  r.e.host.ports.store = Object.assign(Object.create(store), {
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) });
  await r.tick();
  act(s, { kind: 'comment', piece: 'p1', text: 'warmer' });
  await r.tick();
  r.hours(1);
  await r.tick();
  const alarms = async () => (await store.list('demo-bakery', 'alarm',
    () => true)).records.map((x) => x.record);
  const first = async () => (await r.state()).pieces[0];
  return { r, store, file, released, alarms, first,
    changes: () => changes };
}

test('it has one alarm, and a mended file lets the change on', async () => {
  const w = await world();
  assert.equal((await w.first()).status, 'held');
  assert.equal((await w.alarms()).length, 1);
  assert.match((await w.alarms())[0].figures, /voice-cast/);
  w.file.broken = false;
  for (let n = 0; n < 8; n += 1) { w.r.hours(24); await w.r.tick(); }
  const p = await w.first();
  assert.equal(p.status !== 'held', true, p.status);
  assert.equal(p.caption.en, 'warmer');
  assert.equal((await w.alarms()).length, 1);
});

test('a person\'s answer releases it and the change is made', async () => {
  const w = await world();
  const [alarm] = await w.alarms();
  w.file.broken = false;
  const said = await marketingAnswerAlarm(w.store, 'demo-bakery',
    'talk-held', alarm.subject, w.r.now(), 'account-manager',
    { kind: 'action', words: 'Mended, go on.', goOn: true });
  assert.deepEqual(said, { ok: true }, 'answered');
  w.r.hours(1);
  await w.r.tick();
  const answered = w.released.find((x) => x.words === 'Mended, go on.');
  assert.equal(answered?.matter, 'social-kept:p1', JSON.stringify(w.released));
  const p = await w.first();
  assert.equal(p.status !== 'held', true, p.status);
  assert.equal(p.caption.en, 'warmer');
});

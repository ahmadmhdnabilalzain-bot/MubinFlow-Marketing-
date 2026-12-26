// A held direction talk is gone on with what its maker last gave: a second
// run of the same step buys none of the material again, at any door.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { withUsage } from './lib/usage.mjs';
import { askRich } from './lib/rich-ask.mjs';
import { directStep, monitorsOf } from './lib/social-direct.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { emptyReview } from './lib/gen-loop-testkit.mjs';
import { makeDirections } from './lib/social-directions.mjs';
import { lockStep } from './lib/social-lock.mjs';
import { strategyStatements } from './lib/strategy-statements.mjs';
import { atHome } from './lib/talk-home.mjs';

/** A seat that never takes the work and never confirms the ruling. */
function no(prompt) {
  const p = String(prompt);
  if (p.includes('"stands"')) return '{"stands":true,"words":"It stands."}';
  if (p.includes('"confirmed"')) return '{"confirmed":false,"words":"No."}';
  return '{"settled":false,"words":"What of the buyer?"}';
}
const say = async (_role, _step, task) => no(task);
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'again-'));

/** A road's talks, filed in a job: a held one has a folder to tell. */
const talksOfJob = () => atHome([], { dir: tmp(), job: 'INT-again' });

/** `run()` held twice; the maker is paid in the first run only. */
async function twice(run, bought) {
  await assert.rejects(run(), /not confirmed/);
  const first = bought();
  assert.ok(first > 0, 'the material was bought once');
  await assert.rejects(run(), /not confirmed/);
  assert.equal(bought(), first, 'bought again on the second run');
}

test('the campaign directions', async () => {
  const options = ['Bread baked before sunrise', 'Cakes for office days',
    'A tasting box at your door'].map((s) => ({ say: s, why: 'fresh' }));
  let n = 0;
  const talks = talksOfJob();
  const ask = async () => ({ text: JSON.stringify({ options, pick: 1,
    n: n += 1 }) });
  await twice(() => makeDirections({ ask, model: 'm', brief: {}, say,
    talks }), () => n);
});

test('the rich media', async () => {
  const text = JSON.stringify({ routes: [{ kind: 'film', why: 'a process' }],
    references: ['https://example.com/'] });
  let n = 0;
  const talks = talksOfJob();
  const ask = async () => { n += 1; return { text, costUsd: 0 }; };
  await twice(() => askRich('c', ask, undefined, undefined,
    { talks, say }), () => n);
});

test('the monitor screens', async () => {
  let n = 0;
  const talks = talksOfJob();
  const seats = await monitorsOf({ brandFor: async () => ({}),
    seeScreens: async () => { n += 1; return []; },
    door: async (_s, _r, _c, _o, run) => run(),
    talksOf: () => ({ talks }), talkSay: () => say })('c', 'o');
  await twice(() => seats.see(Buffer.from('p'), 1), () => n);
});

test('the directed scenes', async () => {
  let n = 0;
  const talks = talksOfJob();
  const ask = async (a) => {
    if (/"(settled|stands|confirmed)"/.test(a.task)) {
      return { text: no(a.task) };
    }
    if (String(a.system).includes('"findings"')) {
      return { text: '{"findings":[]}', costUsd: 0, model: a.model };
    }
    if (String(a.carried ?? '').includes('## segment')
      && a.step === 'review') return emptyReview(a);
    n += 1;
    return { text: JSON.stringify({ picture: 'An invented man at his desk '
      + 'in a warm office, calm light.' }), costUsd: 0 };
  };
  const inJob = { job: 'INT-again', root: tmp(), service: 'social' };
  await twice(() => withUsage(inJob, () => directStep({ id: 'p1',
    w: { design: { copy: {}, cover: {}, slides: [] } }, talks, ask,
    review: 'Warmer light.', brief: {}, c: 'c', o: 'o',
    config: { ...loopConfig(), reviewHold: { held: false } },
    door: async (_s, _r, _c, _o, run) => run() })), () => n);
});

test('the locked person', async () => {
  const dir = tmp();
  const at = path.join(dir, 'people', '0123456789ab');
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(`${at}.png`, 'picture');
  fs.writeFileSync(`${at}.json`, '{"verdict":{"believed":true}}');
  let n = 0;
  const talks = talksOfJob();
  await twice(() => lockStep({ w: { design: {} }, dir, model: 'm', talks,
    say, take: '0123456789ab', ask: async () => {
      n += 1;
      return { text: '{"head":{},"person":{}}' };
    } }), () => n);
});

test('the strategy statements', async () => {
  const dir = tmp();
  const put = (name, t) => { const f = path.join(dir, name);
    fs.writeFileSync(f, t); return f; };
  const statements = [...Array(10).keys()].map((i) => (i
    ? `S${i + 1} FAMILY-WIDE ${i}: a point.`
    : 'S1 FAMILY: one company, Alpha.'));
  const gates = await import('../packages/marketing/src/marketing/index.ts');
  let n = 0;
  const seat = { id: 's', model: 'm', ask: async (a) => {
    if (!a.work) return { text: no(a.prompt), costUsd: 0 };
    n += 1;
    return { text: JSON.stringify({ statements }), costUsd: 0 };
  } };
  const o = { out: path.join(dir, 'out'),
    brief: put('b.md', 'snapshot: {"serviceLines":["Alpha (live)"]}'),
    facts: put('f.md', 'Facts.'), oldCopy: put('o.md', 'Old.') };
  await twice(() => strategyStatements(o, seat, gates,
    { ask: async (a) => ({ text: no(a.prompt), costUsd: 0 }) }), () => n);
});

// A module written on a ruling stays written: a run that dies before the
// reviewer reads it reads it next time, and asks the developer for no
// other. A silent reviewer costs no try (own-module-step).
import { lifting } from './lib/had-testkit.mjs';
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { checkWithModules } from './lib/own-module-step.mjs';
import { noAnswer } from './lib/seat-silence.mjs';

const PLAN = { plan: {}, needsModule: [{ what: 'a lamp' }], behaviours: [] };
const code = (n) => 'export default function mount() '
  + `{ document.title = 'take ${n}'; }`;
const titled = (s) => /take (\d+)/.exec(s)?.[1];

/** A module taken to a ruling against it. `state.said()` answers each
 * reading of a module written on that ruling; `state.page()` and
 * `state.words()` may stop the run between the write and that reading. */
function road(t, { mute = false } = {}) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mod-mend-'));
  const copy = `${dir}-dead`;
  t.after(() => [dir, copy].forEach((d) =>
    fs.rmSync(d, { recursive: true, force: true })));
  const file = path.join(dir, 'index.html');
  fs.writeFileSync(file, '<html><body></body></html>');
  const state = { written: 0, ruled: 0, read: [], said: () => 'yes',
    page: () => '', words: () => '', dark: () => false, order: {} };
  const die = () => {
    fs.cpSync(dir, copy, { recursive: true });
    throw new Error('the run was killed');
  };
  const ask = async (q) => {
    const say = (text) => ({ text, costUsd: 0 });
    const lift = lifting(q.task);
    if (lift) return say(lift);
    if (q.task.startsWith('Rule on')) {
      state.ruled = state.written;
      return say('{"stands":false,"words":"write it plainer"}');
    }
    if (q.task.startsWith('Say whether you have')) {
      return say('{"confirmed":true,"words":"I have it."}');
    }
    if (q.task.startsWith('You wrote the module again')) {
      if (state.words() === 'killed') die();
      return say('{"words":"Plainer now."}');
    }
    if (q.step !== 'review') {
      state.written += 1;
      return say(JSON.stringify({ code: code(state.written),
        ...(mute && state.ruled ? {} : { words: 'Changed.' }) }));
    }
    if (!q.task.includes('"ruling":')) {
      return say(JSON.stringify({ score: 60, adjustments: [{
        what: `sharper ${state.written}`, where: 'lamp', rule: 'x' }] }));
    }
    const got = state.said();
    state.read.push(titled(q.task));
    if (got === 'killed') die();
    if (got === 'mute') throw noAnswer('no answer');
    return say(JSON.stringify({ settled: got === 'yes',
      words: got === 'yes' ? 'It is plain.' : 'Not yet.' }));
  };
  const c = loopConfig();
  const interact = async () => {
    if (state.ruled && state.page() === 'killed') die();
    return state.dark() ? ['interaction: the lamp is dark'] : [];
  };
  const run = async () => {
    const got = await checkWithModules(
      { jobNumber: 'INT-k', order: state.order }, { catalogueRoot: dir,
        jobsRoot: dir, interact, ask, loop: { ...c, reviewHold:
          { ...c.reviewHold, held: false, lifts: [] } } }, PLAN, file, dir)
      .catch((e) => [e.message]);
    if (fs.existsSync(copy)) {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.renameSync(copy, dir);
    }
    t.mock.timers.tick(5 * 3600_000);
    return got;
  };
  const talks = () => JSON.parse(fs.readFileSync(
    path.join(dir, 'module-talks.json'), 'utf8'));
  /** Runs, eight times at most, until `done()`. */
  const until = async (done) => {
    let got;
    for (let n = 0; n < 8 && !done(); n += 1) got = await run();
    return got;
  };
  /** The take the page now carries. */
  const inPage = () => titled(fs.readFileSync(
    path.join(dir, 'own', 'a-lamp.js'), 'utf8'));
  return { state, run, until, talks, inPage };
}

/** The ruled module was read and passed; nothing more is asked or bought. */
async function settledBy(w) {
  assert.ok(w.talks().at(-1).acted, JSON.stringify(w.talks().at(-1).turns));
  const { written, read } = w.state;
  const reads = read.length;
  assert.deepEqual(await w.run(), []);
  assert.equal(w.state.written, written, 'nothing is written again');
  assert.equal(w.state.read.length, reads, 'nothing is read again');
  assert.equal(w.talks().length, 1, 'no second talk on the same module');
}

const oneMore = (w) => assert.equal(w.state.written, w.state.ruled + 1,
  'one module on the ruling');

for (const [name, plant, opts] of [
  ['at the reading', (s, once) => { s.said = once('yes'); }],
  ['at the page check', (s, once) => { s.page = once(''); }],
  ['while the developer is asked for words',
    (s, once) => { s.words = once(''); }, { mute: true }],
]) {
  test(`killed ${name}: the ruled module is not written again`,
    async (t) => {
      const w = road(t, opts);
      let died = false;
      plant(w.state, (then) => () => {
        if (died) return then;
        died = true;
        return 'killed';
      });
      await w.until(() => died);
      assert.ok(died);
      await w.until(() => w.talks().at(-1).acted);
      oneMore(w);
      await settledBy(w);
    });
}

// `n` modules written on the ruling are dark; the run dies on the last
for (const n of [1, 2]) {
  test(`killed on dark ruled module ${n}: another is written`,
    async (t) => {
      const w = road(t);
      const dark = () => {
        const on = Number(w.inPage()) - w.state.ruled;
        return w.state.ruled > 0 && on >= 1 && on <= n;
      };
      let died = false;
      w.state.page = () => (dark() && !died
        && Number(w.inPage()) === w.state.ruled + n
        ? (died = true, 'killed') : '');
      w.state.dark = dark;
      await w.until(() => died);
      await w.until(() => w.talks().at(-1).acted);
      assert.equal(w.state.written, w.state.ruled + n + 1);
      assert.deepEqual(w.state.read, [String(w.state.ruled + n + 1)]);
      await settledBy(w);
    });
}

test('silent, then no, then yes: one more module, and the talk ends',
  async (t) => {
    const w = road(t);
    const said = ['mute', 'no'];
    w.state.said = () => said.shift() ?? 'yes';
    await w.until(() => w.state.read.length >= 3);
    const n = w.state.ruled;
    assert.deepEqual(w.state.read, [n + 1, n + 1, n + 2].map(String));
    assert.equal(w.state.written, n + 2, 'the silence cost no module');
    await settledBy(w);
  });

test('a reviewer silent four times: the manager reads in its place',
  async (t) => {
    const w = road(t);
    w.state.said = () => 'mute';
    await w.until(() => w.state.read.length >= 4);
    await w.run();
    await w.run();
    oneMore(w);
    assert.ok(w.talks().at(-1).turns.some((x) => x.takes),
      JSON.stringify(w.talks().at(-1).turns.slice(-6)));
  });

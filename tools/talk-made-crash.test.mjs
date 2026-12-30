// The make talk with the run killed at every file write it makes: after
// each death the order goes on to delivered or to one held row, no paid
// make past two and no seat asked without end.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mock, test } from 'node:test';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { placeNow } from './lib/paid-place.mjs';
import { openGate } from './lib/pre-make.mjs';

/** Minutes after the first run at which the order is run again. */
const TIMES = [0, 1, 10, 11, 60, 61, 360, 361, 720, 1080, 1440, 1441,
  1800, 2160, 2520, 2880];
const WRITES = ['writeFileSync', 'appendFileSync', 'renameSync', 'rmSync',
  'copyFileSync'];
const json = (o) => JSON.stringify(o);
const made = (c) => String(c.task).includes('--- the made thing ---');
const bent = [{ what: 'the handle is bent', where: 'left', rule: 'bar' }];

/** Kills the process at write `kill` under `dir`. */
function killer(fs, dir, kill) {
  // pending: a render is back and not yet filed
  const state = { n: 0, dead: false, at: '', pending: false, lost: false };
  const real = Object.fromEntries(WRITES.map((k) => [k, fs[k]]));
  for (const k of WRITES) {
    fs[k] = (file, ...more) => {
      if (!String(file).startsWith(dir)) return real[k](file, ...more);
      if (!state.dead && ++state.n === kill) {
        state.dead = true;
        state.lost = state.pending;
        state.at = `${k} ${path.basename(String(file))}`;
      }
      if (state.dead) throw new Error('the run died');
      const got = real[k](file, ...more);
      const to = String(k === 'renameSync' ? more[0] : '');
      if (/(-waiting|\/\d)\.json$/.test(to)) state.pending = false;
      return got;
    };
  }
  state.undo = () => Object.assign(fs, real);
  return state;
}

/** A process that is gone leaves no live lock behind. */
function unlock(fs, dir) {
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir, { recursive: true })) {
    if (/\.lock(\.break)?$/.test(f)) {
      fs.rmSync(path.join(dir, f), { force: true });
    }
  }
}

const rowsIn = (fs, dir) => ['held.json', 'order.json'].flatMap((n) => {
  const file = path.join(dir, n);
  if (!fs.existsSync(file)) return [];
  const got = JSON.parse(fs.readFileSync(file, 'utf8'));
  return (got.approvals ?? got).filter((r) => r.kind === 'held');
});

/** `seats(w)`: the answers by step; `judge(w, c)` the first judging. */
function scene({ seats, ends, triesOut = false }) {
  async function run({ take, kill, fs, mock, start }) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'made-crash-'));
    const w = { renders: 0, asks: 0, ruled: false, end: '' };
    const state = killer(fs, dir, kill);
    const alive = () => {
      if (state.dead) throw new Error('the run died');
    };
    const over = Object.fromEntries(Object.entries(seats(w)).map(
      ([step, f]) => [step, (c) => {
        alive();
        w.asks += 1;
        return f(c);
      }]));
    const what = job({ kind: 'picture', madeBy: 'web-developer',
      premakeConfig: openGate(), ...(take
        ? { shelf: { dir: path.join(dir, 'shelf'), take } } : {}) });
    // the paid door, as the roads meet it: a purchase is filed under its
    // place before it is sent, and the same place asked again collects it
    const bought = new Map();
    const once = () => generate(what, { config: config(false),
      model: fakeModel(over), folder: { dir, job: 'INT-crash' },
      render: async () => {
        alive();
        const place = placeNow();
        assert.ok(place, 'a render with no place could be bought twice');
        if (!bought.has(place)) bought.set(place, w.renders += 1);
        const n = bought.get(place);
        state.pending = true;
        return { content: `made ${n}`, model: 'm', files: [{
          name: 'x.png', bytes: Buffer.from(`x${n}`) }] };
      } }).then(() => 'delivered', (e) => `held: ${e.message}`);
    let died = false;
    try {
      for (const m of TIMES) {
        mock.timers.setTime(start + m * 60_000);
        w.end = await once();
        // nothing waits, on any run, without the row that wakes it
        if (!state.dead && w.end !== 'delivered' && !rowsIn(fs, dir).length) {
          w.bare ??= `${m}: ${w.end.slice(0, 90)}`;
        }
        if (state.dead && !died) {
          died = true;
          state.dead = false;
          unlock(fs, dir);
        } else if (w.end === 'delivered') break;
      }
    } finally {
      state.undo();
    }
    return { ...w, rows: rowsIn(fs, dir).length, writes: state.n,
      at: state.at, lost: state.lost, dir };
  }
  /** What is wrong with where a run ended; '' where nothing is. */
  const wrong = (got) => {
    const out = [];
    if (got.bare) out.push(`no row at ${got.bare}`);
    const end = got.end === 'delivered' ? 'delivered' : 'held';
    // a paid make lost with its run may leave no make for the ruling
    // the two tries of a ruling: the broken mend and the run that died
    const spent = triesOut && got.renders < 2;
    if (end !== ends && !((got.lost || spent) && end === 'held')) {
      out.push(`ended ${got.end.slice(0, 160)}`);
    }
    if (end === 'delivered' && got.rows) out.push(`${got.rows} rows left`);
    if (end === 'held' && got.rows !== 1) out.push(`${got.rows} rows`);
    if (got.renders > 2) out.push(`${got.renders} renders`);
    if (got.asks > 30) out.push(`${got.asks} asks`);
    return out.join('; ');
  };
  return { run, wrong };
}

const review = (w, faulty) => (c) => json({ adjustments: made(c) && faulty(w)
  ? bent : [], checked: c.segments.map((s) => ({ segment: s.id,
  reason: 'read' })) });
const said = (settled) => json({ settled, words: settled ? 'Mended.'
  : 'Still bent.' });
const adjust = (w, text = (c) => `draft v${w.renders + 2}`) => (c) => json({
  outcomes: [{ index: 0, status: 'applied', reason: 'as told' }],
  text: text(c) });
const talk = (w, confirm, rule) => ({ adjust: adjust(w), confirm,
  rule: () => rule(), have: () => had('I have it.'),
  ack: () => had('I have it.') });

const SCENARIOS = {
  'the first judging never comes': scene({ ends: 'held', seats: (w) => ({
    ...talk(w, () => said(true), () => ruled('Use it.', true)),
    review: (c) => {
      if (made(c)) throw new Error('the judge is out');
      return review(w, () => false)(c);
    } }) }),
  'the first make passes': scene({ ends: 'delivered', seats: (w) => ({
    review: review(w, () => false),
    ...talk(w, () => said(true), () => ruled('Use it.', true)) }) }),
  'the second make is taken': scene({ ends: 'delivered', seats: (w) => ({
    review: review(w, () => w.renders < 2),
    ...talk(w, () => said(w.renders >= 2),
      () => ruled('Use it.', true)) }) }),
  'never taken, ruled no': scene({ ends: 'held', seats: (w) => ({
    review: review(w, () => true),
    ...talk(w, () => said(false), () => ruled('Not used.', false)) }) }),
  'never taken, ruled used': scene({ ends: 'delivered', seats: (w) => ({
    review: review(w, () => true),
    ...talk(w, () => said(false), () => ruled('Use it.', true)) }) }),
  'made once more on the ruling': scene({ ends: 'delivered', seats: (w) => ({
    review: review(w, () => true),
    ...talk(w, () => said(w.ruled && w.renders === 2), () => {
      w.ruled = true;
      return ruled('Draw it straight.', false);
    }),
    adjust: adjust(w, (c) => (String(c.task).includes('The ruling')
      ? 'draft straight' : 'draft v1')) }) }),
  // a mend that made nothing uses up no make, and a paid make is read
  'ruled remake, the mend breaks once': scene({ ends: 'delivered',
    triesOut: true, seats: (w) => ({
      review: review(w, () => true),
      ...talk(w, () => said(w.ruled && w.renders === 2), () => {
        w.ruled = true;
        return ruled('Draw it straight.', false);
      }),
      adjust: adjust(w, (c) => {
        if (!String(c.task).includes('The ruling')) return 'draft v1';
        if (w.broke) return 'draft straight';
        w.broke = true;
        throw new Error('down');
      }) }) }),
};

const START = Date.parse('2026-12-01T08:00:00Z');

for (const [name, scene] of Object.entries(SCENARIOS)) {
  for (const take of [false, true]) {
    test(`${name}${take ? ', shelf that takes' : ''}: killed at every write`,
      async (t) => {
        mock.timers.enable({ apis: ['Date'], now: START });
        t.after(() => mock.timers.reset());
        const clean = await scene.run({ take, fs, mock, start: START });
        const bad = [];
        for (let kill = 1; kill <= clean.writes; kill += 1) {
          const got = await scene.run({ take, kill, fs, mock,
            start: START });
          const why = scene.wrong(got);
          if (why) bad.push(`write ${kill} (${got.at}): ${why}`);
        }
        t.diagnostic(`${clean.writes} writes; clean: ${clean.end}, renders ${
          clean.renders}, asks ${clean.asks}, rows ${clean.rows}`);
        assert.equal(scene.wrong(clean), '');
        assert.deepEqual(bad, []);
      });
  }
}

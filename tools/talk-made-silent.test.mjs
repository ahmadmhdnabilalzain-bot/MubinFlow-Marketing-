// The make-judge talk when one seat says nothing, run through the loop
// itself for thirty hours of its clock: the silence is filed on the talk,
// the seat is asked on the clock, one Account Manager row is filed and
// goes with the confirmation, and no make is bought twice.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mock, test } from 'node:test';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { ruled } from './lib/had-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';

const START = Date.parse('2026-12-01T08:00:00Z');
const MIN = 60_000;
const made = (c) => String(c.task).includes('--- the made thing ---');
const json = (o) => JSON.stringify(o);
const review = (c) => json({ adjustments: made(c)
  ? [{ what: 'the handle is bent', where: 'left', rule: 'bar' }] : [],
checked: c.segments.map((s) => ({ segment: s.id, reason: 'read' })) });
const said = (settled) => json({ settled, words: settled ? 'Mended.'
  : 'Still bent.' });

/** A loop on its own job folder; `w.seat(c)` answers a talk step. */
function world(seat) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'made-silent-'));
  const w = { dir, calls: {}, renders: 0, silent: true, ruled: 0,
    refuses: false };
  const step = (name, c) => {
    w.calls[name] = (w.calls[name] ?? 0) + 1;
    return seat(w, name, c);
  };
  w.run = () => generate(job({ kind: 'picture', madeBy: 'web-developer',
    premakeConfig: openGate() }), { config: config(false),
    folder: { dir, job: 'INT-made' },
    model: fakeModel({ review,
      adjust: (c) => {
        const no = w.refuses && !String(c.task).includes('The ruling');
        return json({ outcomes: [{ index: 0,
          status: no ? 'refused' : 'applied',
          reason: w.wordless ? '' : 'as told' }],
        text: no ? 'draft v1' : `draft v${w.renders + 2}` });
      },
      confirm: (c) => step('confirm', c), rule: (c) => step('rule', c),
      have: (c) => step('have', c), ack: (c) => step('ack', c) }),
    render: async () => ({ content: `made ${++w.renders}`, model: 'm',
      files: [{ name: 'x.png', bytes: Buffer.from(`x${w.renders}`) }] }) })
    .then(() => 'delivered', (e) => e.name === 'AssertionError'
      ? Promise.reject(e) : 'held');
  w.rows = () => {
    const file = path.join(dir, 'held.json');
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8'))
      .filter((r) => r.kind === 'held') : [];
  };
  return w;
}

/** A run every 10 minutes for 30 hours; the minutes at which `name` was
 * asked, and the most rows seen at once. */
async function thirty(w, name) {
  const at = [];
  let most = 0;
  for (let m = 0; m <= 30 * 60; m += 10) {
    mock.timers.setTime(START + m * MIN);
    const was = w.calls[name] ?? 0;
    await w.run();
    if ((w.calls[name] ?? 0) > was) at.push(m);
    most = Math.max(most, w.rows().length);
  }
  return { at, most };
}

/** After the thirty hours the seat speaks: confirmed, no row, no make. */
async function speaks(w) {
  w.silent = false;
  const renders = w.renders;
  let got = 'held';
  for (let m = 30 * 60; got === 'held' && m <= 50 * 60; m += 30) {
    mock.timers.setTime(START + m * MIN);
    got = await w.run();
  }
  assert.equal(got, 'delivered');
  assert.deepEqual(w.rows(), []);
  assert.equal(w.renders, renders, 'nothing is bought again');
}

const yes = json({ confirmed: true, words: 'I have it.' });
const SEATS = {
  judge: ['confirm', (w, name) => ({ confirm: w.silent ? '' : said(true),
    ack: yes, have: yes, rule: ruled('Use it.', true) })[name]],
  maker: ['ack', (w, name) => ({ ack: w.silent ? '' : yes,
    confirm: said(true), have: yes, rule: ruled('Use it.', true) })[name]],
  manager: ['rule', (w, name) => ({ rule: w.silent ? ''
    : ruled('Use it.', true), confirm: said(false), ack: yes,
  have: yes })[name]],
  asker: ['confirm', (w, name) => {
    if (name === 'rule') {
      w.ruled += 1;
      // past the asker's wakes the manager lets the new work stand
      return w.ruled === 1 ? ruled('Mend it.', false)
        : ruled('Use it.', true);
    }
    if (name !== 'confirm') return yes;
    if (!w.ruled) return said(false);
    return w.silent ? '' : said(true);
  }],
};

for (const [who, [name, seat]] of Object.entries(SEATS)) {
  test(`a silent ${who}: asked on the clock, one row, then confirmed`,
    async (t) => {
      mock.timers.enable({ apis: ['Date'], now: START });
      t.after(() => mock.timers.reset());
      const w = world(seat);
      w.refuses = who === 'asker' || who === 'manager';
      w.wordless = who === 'maker';
      const { at, most } = await thirty(w, name);
      t.diagnostic(`${who}: asked at ${at.join(',')}; calls `
        + `${json(w.calls)}; renders ${w.renders}; rows ${most}`);
      assert.equal(most, 1, 'one row');
      assert.ok(w.renders <= 2);
      // the manager's read ends the asker's talk, and its row with it
      assert.equal(w.rows().length, who === 'asker' ? 0 : 1);
      // a silence is never a try. After its fourth the one who asked gives
      // way (rule (e)): the manager reads the work, and its yes ends it
      if (who === 'asker') {
        assert.deepEqual(at, [0, 10, 60, 360]);
        assert.equal(w.calls.rule, 2);
      } else if (who === 'manager') {
        // four silences, then the one above, on waits of its own
        assert.deepEqual(at,
          [0, 10, 60, 360, 720, 730, 780, 1080, 1440, 1800]);
      } else {
        assert.ok(at.length >= 4 && at.length <= 9, `asked ${at.length}`);
      }
      await speaks(w);
    });
}

test('loop review: a silent reviewer is asked on the clock, one row',
  async (t) => {
    mock.timers.enable({ apis: ['Date'], now: START });
    t.after(() => mock.timers.reset());
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'loop-silent-'));
    let silent = true;
    let asks = 0;
    const run = () => generate(job(), { config: config(false),
      folder: { dir, job: 'INT-text' }, model: fakeModel({
        confirm: () => { asks += 1; return silent ? '' : said(true); } }) })
      .then(() => 'delivered', () => 'held');
    const rows = () => (fs.existsSync(path.join(dir, 'held.json'))
      ? JSON.parse(fs.readFileSync(path.join(dir, 'held.json'), 'utf8'))
        .filter((r) => r.kind === 'held') : []);
    const at = [];
    for (let m = 0; m <= 30 * 60; m += 10) {
      mock.timers.setTime(START + m * MIN);
      const was = asks;
      await run();
      if (asks > was) at.push(m);
    }
    t.diagnostic(`loop: asked at ${at.join(',')}; calls ${asks}; rows ${
      rows().length}`);
    assert.equal(rows().length, 1);
    assert.ok(at.length >= 4 && at.length <= 9, `asked ${at.length}`);
    silent = false;
    mock.timers.setTime(START + 36 * 60 * MIN);
    assert.equal(await run(), 'delivered');
    assert.deepEqual(rows(), []);
  });

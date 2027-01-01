// An approval talk's ruling, confirmation or answer that cannot be read
// whole: asked again saying why, counted on file across runs, then one row.
import './lib/ts-load.mjs';
import { lifting } from './lib/had-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { decideOnOrder } from './lib/approval-gate.mjs';
import { loadApprovals } from './lib/approvals.mjs';
import { parseAnswer } from './lib/approval-seats.mjs';
import { faultOf } from './lib/seat-silence.mjs';
import { openRows } from './lib/held-rows.mjs';
import { unsettled } from './lib/talk-state.mjs';

const matrix = loadApprovals(new URL('..', import.meta.url).pathname);
const A = 'website-design';
const GOOD = {
  answer: { words: 'Mended.', confirmed: true },
  confirm: { settled: true, words: 'Taken.' },
  have: { confirmed: true, words: 'I have it.' },
  rule: { stands: true, words: 'It stands.' },
};

/** A run's clock, still while it runs; `next` puts it past every gap. */
const clock = () => {
  let at = Date.parse('2026-12-01T09:00:00.000Z');
  return { now: () => new Date(at).toISOString(),
    next: () => { at += 400 * 60_000; } };
};

/** Every answer of kind `bad` is unreadable; `asked` keeps its askings. */
const side = (bad, asked) => async (i) => {
  if (i.kind === 'lift') return lifting(i.task);
  if (i.kind === bad) {
    asked.push(i.unreadable === true);
    return parseAnswer(`Fine: ${JSON.stringify(GOOD[bad])}`);
  }
  return GOOD[i.kind] ?? { verdict: 'return', reasons: ['Again.'] };
};

for (const bad of ['answer', 'rule', 'have']) {
  test(`an unreadable "${bad}": asked again saying why, then one row`,
    async () => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unread-'));
      const file = path.join(dir, 'order.json');
      const order = { jobNumber: 'J1' };
      let version = 0;
      const asked = [];
      const { now, next } = clock();
      // each run comes after every gap: one asking of a side a run
      const run = () => decideOnOrder(order, A, { matrix, now,
        ask: side(bad, asked), work: () => version,
        rework: async () => { version += 1; },
        save: () => fs.writeFileSync(file, JSON.stringify(order)) });
      const out = [];
      for (let n = 0; n < 4; n += 1) {
        next();
        out.push(await run().then((r) => r.status, (e) => e.message));
      }
      const open = openRows(file, 'J1');
      // one row for each talk that stopped; a ruling that stops leaves the
      // later talk behind its row
      const held = order.talks.filter(unsettled)
        .filter((t) => bad !== 'rule' || t.ruler).map((t) => t.id);
      assert.deepEqual(open.map((x) => x.talk).sort(), held.sort(), `${out}`);
      assert.ok(held.length > 0, `${out}`);
      // the runs are 400 minutes apart, past every gap of the rule (10,
      // 60, 360): each seat that owes is asked once a run, told why after
      // the first, and no count of askings ends the talk
      const seats = { answer: 2, rule: 1, have: 3 }[bad];
      assert.deepEqual(asked, [...Array(seats).fill(false),
        ...Array(seats * 3).fill(true)], `${out}`);
      assert.equal(out.at(-1), 'held', `${out}`);
    });
}

// silence is no try: it is thrown on, and nothing is counted or closed
// (a busy service, marked as the call itself marks it: seat-silence.mjs)
const quiet = [['a broken call',
  () => { throw faultOf('529', { status: 529 }); }],
  ['an empty reply', () => parseAnswer('  ')]];
for (const bad of ['answer', 'have']) {
  for (const [what, fail] of quiet) {
    test(`${what} on "${bad}" is thrown on and never counted`, async () => {
      const order = { jobNumber: 'J1' };
      let version = 0;
      let asked = 0;
      const ok = side('none', []);
      const { now, next } = clock();
      const run = () => decideOnOrder(order, A, { matrix, now,
        ask: async (i) => {
          if (i.kind !== bad) return ok(i);
          asked += 1;
          return fail();
        }, work: () => version,
        rework: async () => { version += 1; }, save: () => {} });
      for (let n = 0; n < 4; n += 1) {
        next();
        await assert.rejects(run(), /529|no JSON object/);
      }
      // each side is asked in every run, whether or not the other failed
      assert.equal(asked, bad === 'have' ? 8 : 4);
      const counts = order.talks.map((t) => t.asks ?? {});
      // silence uses no try: no count and no try is on any talk
      assert.ok(order.talks.length > 0);
      assert.deepEqual(counts, order.talks.map(() => ({})));
      assert.doesNotMatch(JSON.stringify(order.talks),
        /A try at the ruled work/);
      assert.deepEqual(order.talks.flatMap((t) => t.turns)
        .filter((x) => x.silent), []);
    });
  }
}

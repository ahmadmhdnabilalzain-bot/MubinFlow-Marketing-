// A repair our own flow refuses: the builder's next try is told why in
// words, the log says it, and the hold names it, not only the page's fault.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { toBuilder } from './lib/build-refusal.mjs';
import { builder, read, run, seat, world }
  from './lib/build-match-testkit.mjs';

const WHY = 'search gate: en/about has no description';

/** The flow refuses every build filed after the first order's own. */
const refusing = (w, told) => ({ ...builder(w, told), flow: { main:
  async () => {
    console.log(`REFUSED ${WHY}`);
    process.exitCode = 1;
  } } });

test('the flow\'s reason reaches the builder, the log and the row',
  async () => {
    const w = world();
    const told = [];
    const said = [];
    const log = console.log;
    console.log = (...x) => said.push(x.join(' '));
    let last;
    try {
      const b = refusing(w, told);
      for (let i = 0; i < 6; i += 1) {
        last = await run(w, { ask: seat(['differs']) }, b);
      }
    } finally { console.log = log; }
    assert.ok(told.length > 1, `asked ${told.length} time(s)`);
    assert.doesNotMatch(told[0], /search gate/);
    assert.ok(told[1].includes(WHY), told[1]);
    assert.ok(said.some((l) => l.includes(WHY) && /refused/i.test(l)));
    const o = read(w.file);
    const rows = (o.approvals ?? []).filter((r) => r.kind === 'held');
    const words = [last.message, o.buildMatchTold?.note,
      ...rows.map((r) => r.why)].join(' ');
    assert.ok(words.includes(WHY), words);
    assert.ok(rows.some((r) => r.why.includes(WHY)), JSON.stringify(rows));
  });

test('a reason said about an older build is not told again', async () => {
  const w = world();
  const b = refusing(w, []);
  await run(w, { ask: seat(['differs']) }, b);
  const at = () => toBuilder(w.file, 'the headline differs');
  assert.match(at(), /search gate/);
  const o = read(w.file);
  // another road files a newer build of the site
  fs.writeFileSync(w.file, JSON.stringify({ ...o, records: [...o.records,
    { ...o.records.find((r) => r.artifact === 'website-build'),
      finished: 'later' }] }));
  assert.equal(at(), 'the headline differs');
});

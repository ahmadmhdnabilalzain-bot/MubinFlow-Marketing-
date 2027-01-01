// Owner rule 4mq and am-16: a gate fault and a review's changes each
// get their own single revision of `make website-concept`; every
// refusal reason is kept in full in the run folder; the suite record is
// the only source of product names. Scripted sessions, nothing paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { refusedWords } from './lib/card-expand-live.mjs';
import { inOrder, read } from './lib/make-testkit.mjs';
import { orderContext } from './lib/order-context.mjs';
import { makerShared } from './lib/make-concept.mjs';
import { makerSession, scriptedAsk } from './lib/concept-testkit.mjs';
import {
  good, keptOf, make, prepare, versioned,
} from './lib/concept-flow-kit.mjs';

// These tests stand in a maker that submits faults unchecked, to prove the
// host's own gates still judge it (am-40: a real one checks first).
process.env.MAKE_TEST_UNCHECKED = '1';

const slip = (b) => { b.conceptReview.bench = 'no-such-bench.json'; };
const sessions = (n, input) => inOrder(...Array.from({ length: n },
  () => makerSession(input)));

/** An input whose nth submits carry the planted faults (from 1). */
function planted(w, kept, faults) {
  let v = 0;
  return versioned(() => {
    v += 1;
    const fault = faults[v - 1];
    return good(w, structuredClone(kept), fault ? (b) => { fault(b); return b; }
      : undefined)();
  });
}

const refusalOf = (w) => fs.readFileSync(path.join(w.dir, 'runs',
  'website-concept-refusal.txt'), 'utf8');

test('4mq: a gate slip, then review changes, then approval files it',
  async () => {
    const w = await prepare('b-both');
    const input = planted(w, await keptOf(), [slip]);
    const ask = scriptedAsk(['changes-asked', 'approved']);
    const r = await make(w, {}, sessions(3, input), ask.ask);
    assert.equal(r.code, 0, r.out);
    const rec = read(w.file).records.find((x) =>
      x.artifact === 'website-concept');
    assert.equal(rec.returns, 2, 'one gate revision, one review revision');
    assert.equal(ask.seen.filter((t) => !t.startsWith('Ten')).length, 2);
  });

test('4xx: four gate slips are refused, in full, with no review',
  async () => {
  const w = await prepare('b-gate2');
  const input = planted(w, await keptOf(), [slip, slip, slip, slip]);
  const ask = scriptedAsk(['approved']);
  const r = await make(w, {}, sessions(4, input), ask.ask);
  assert.equal(r.code, 1);
  assert.match(r.out, /make-out-of-step: .*gate revision/);
  assert.equal(ask.seen.filter((t) => !t.startsWith('Ten')).length, 0);
  assert.equal(read(w.file).records.filter((x) =>
    x.artifact === 'website-concept').length, 0);
});

test('4mq: a gate slip then three review asks are refused after four '
  + 'maker calls', async () => {
  const w = await prepare('b-review2');
  const input = planted(w, await keptOf(), [slip]);
  const ask = scriptedAsk(['changes-asked']);
  const r = await make(w, {}, sessions(4, input), ask.ask);
  assert.equal(r.code, 1);
  assert.match(r.out, /make-out-of-step: .*review revision/);
  assert.equal(ask.seen.filter((t) => !t.startsWith('Ten')).length, 3,
    'three reviews: the first asks, then one after each of two revisions');
});

test('4mq: a refusal writes every reason in full to the run folder',
  async () => {
    const w = await prepare('b-long');
    const kept = await keptOf();
    const many = (b) => b.landingConcepts.forEach((c, i) => {
      if (i < 5) c.headline = `Something quite else number ${i} here`;
    });
    const input = planted(w, kept, [many, many, many, many]);
    const r = await make(w, {}, sessions(4, input), scriptedAsk().ask);
    assert.equal(r.code, 1);
    const file = refusalOf(w);
    const hits = file.match(/headline is not the council's/g) ?? [];
    assert.equal(hits.length, 5, 'all five reasons are in the file');
    assert.match(r.out, /website-concept-refusal\.txt/);
    const long = scriptedAsk(['changes-asked']);
    const ask = (a) => long.ask(a).then((x) => (/^(Ten|\[DATA)/.test(a.task)
      // a ranking is an answer, not a review: it stays whole
      || /^."setRanks/.test(x.text)
      ? x : { ...x, text: `${x.text}\n${'Reason. '.repeat(400)}END` }));
    const w2 = await prepare('b-long2');
    const one = planted(w2, kept, []);
    const r2 = await make(w2, {}, sessions(3, one), ask);
    assert.equal(r2.code, 1);
    assert.match(refusalOf(w2), /END\n$/, 'a long review is whole');
    assert.ok(r2.out.length < 2500, 'the printed text stays short');
    assert.match(r2.out, /: \d+ reasons? \(every reason, in full: /);
    assert.match(refusedWords(r2.out.split('\n')), /END\n$/,
      'whoever is told of the refusal gets the reasons whole');
  });

test('4py: the order context holds the suite record before the '
  + 'amendments, as the source of names', async () => {
  const w = await prepare('b-names');
  const order = read(w.file);
  const ctx = orderContext(order);
  const at = ctx.indexOf('Suite record (the ONLY source');
  assert.ok(at >= 0, 'the record is printed');
  assert.ok(at < ctx.indexOf('Amendments'), 'before the amendments');
  assert.ok(at < ctx.indexOf('Signed client brief'), 'and the brief');
  assert.match(ctx.slice(at, at + 400), /live/);
});

test('am-16: the maker is told the suite record alone gives names',
  async () => {
    const order = read((await prepare('b-names')).file);
    const shared = makerShared('S', order, [], 0, 'b.json', 'none');
    assert.match(shared, /only source of exact product names/);
    assert.match(shared, /character for character/);
    assert.match(shared, /never copy a name from them/);
    const at = shared.indexOf('Suite record (the ONLY source');
    assert.ok(at > 0 && at < shared.indexOf('Website concept task'));
  });

// A card the rule reader faulted, then reads clean, but will not confirm:
// its talk goes to the manager above both and each side confirms before
// the set is ready (the real card step).
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { runCardStep } from './lib/card-steps.mjs';
import { talksOf } from './lib/card-talk-step.mjs';
import { releaseAll } from './lib/card-release-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';
import { ruleSeat } from './lib/had-testkit.mjs';
import { isRuleSystem } from './lib/rule-reader.mjs';
import { ruleAnswer } from './lib/rule-read-standin.mjs';
import { FORM } from './lib/talk-say.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';

/** The read's answer, with the draft `low` of a batch faulted. */
function faulted(q, low) {
  const got = JSON.parse(ruleAnswer(q.task));
  const file = /^### (\S+)$/m.exec(q.system)?.[1];
  const row = got.drafts?.find((d) => d.id === low);
  if (row) {
    row.findings = [{ file, line: 1, words: 'x', why: 'a mark',
      fix: 'drop it' }];
  }
  return JSON.stringify(got);
}

/** One order's card step; `seat.low` is faulted, `seat.refuses` is set. */
function order(seat) {
  const file = cardOrder();
  const { deps } = standInDeps(file);
  let calls = 0;
  const ask = async (q) => {
    const { low, refuses } = seat;
    calls += 1;
    const said = (text) => ({ costUsd: 0, model: q.model, text });
    // a side that will not confirm the ruling
    if (refuses && q.system.includes(TALK_FORM.have)) {
      return said('{"confirmed":false,"words":"Not yet."}');
    }
    // a writer that now does what the ruling says
    if (seat.complies && q.task.includes('The manager ruled:')) {
      const card = JSON.parse(/\{[\s\S]*?\n?\}(?=\n\n## What)/.exec(
        q.task)[0]);
      return said(JSON.stringify({ card: { ...card,
        lead: `${card.lead} Today.` } }));
    }
    // the reader, asked about the new work, says it is settled
    if (seat.complies && /^Talk\./.test(q.system)
      && q.task.includes('"settled"')) {
      return said('{"settled":true,"words":"It stands now."}');
    }
    if (/^Talk\./.test(q.system)) {
      return said(low && !seat.complies && q.system.includes(FORM.confirm)
        ? '{"settled":false,"words":"Still there."}'
        : ruleSeat(q, 'I have it; it stands as ruled.'));
    }
    if (isRuleSystem(q.system)) {
      return said(low ? faulted(q, low) : ruleAnswer(q.task));
    }
    return deps.ask(q);
  };
  const docs = path.join(path.dirname(file), 'docs', 'concept-cards.json');
  const run = async () => {
    calls = 0;
    const r = await runCardStep('concept-cards', { file,
      deps: { ...deps, ask }, jobNumber: 'job-1' });
    return { ok: r.ok, message: r.message, calls,
      rec: JSON.parse(fs.readFileSync(docs, 'utf8')) };
  };
  return { run, file };
}

const victim = async () => (await order({}).run()).rec.kept[0].id;

test('an open rule-read talk goes to the manager before the set is ready',
  async () => {
    const low = await victim();
    const got = await order({ low }).run();
    const talks = talksOf(got.rec).filter((t) => t.id.endsWith(low));
    assert.equal(talks.length, 1, 'the planted fault opened no talk');
    if (got.ok) assert.equal(talks[0].state, 'confirmed', talks[0].state);
    assert.ok(talks[0].ruler, `no manager ruled: ${talks[0].state}`);
  });

for (const complies of [true, false]) {
  test(`a ruling a side will not confirm holds; complies ${complies}`,
    async () => {
      const seat = { low: await victim(), refuses: true };
      const { run, file } = order(seat);
      assert.equal((await run()).ok, false, 'ready over an open ruling');
      assert.ok(openRows(file, 'job-1').length > 0, 'held with no row');
      assert.equal((await run()).calls, 0, 'asked again while held');
      Object.assign(seat, { refuses: false, complies });
      releaseAll(file);
      const after = await run();
      assert.equal(after.ok, complies, after.message);
      // the ruled talk stays on file and the card stays accounted for
      assert.ok(talksOf(after.rec).some((t) => t.ruler
        && t.id === `rule-read:${seat.low}`), 'the ruled talk left the record');
      assert.ok(['kept', 'spare', 'gateDropped', 'readerDropped', 'replaced']
        .some((k) => JSON.stringify(after.rec[k] ?? []).includes(
          `"${seat.low}"`)), 'the card left every list');
      const open = talksOf(after.rec).filter((t) => t.state !== 'confirmed');
      assert.deepEqual(open, []);
      if (complies) assert.deepEqual(openRows(file, 'job-1'), []);
      else {
        assert.ok(openRows(file, 'job-1').length > 0, 'held with no row');
        assert.equal((await run()).calls, 0, 'asked again while held');
      }
    });
}

// A card dropped from the set with its rule-read talk still unfinished:
// the set may not be ready while two seats have not ended that talk.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { runCardStep } from './lib/card-steps.mjs';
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
    if (seat.complies && q.task.includes('Ruling to follow')) {
      const card = JSON.parse(/\{[\s\S]*?\n?\}(?=\n\n## What)/.exec(
        q.task)[0]);
      return said(JSON.stringify({ card: { ...card,
        lead: `${card.lead} Today.` } }));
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

/** Every rule-read talk filed anywhere in the record. */
const talksOf = (v, out = []) => {
  if (v && typeof v === 'object') {
    if (v.channel === 'rule-read' && v.turns) out.push(v);
    Object.values(v).forEach((x) => talksOf(x, out));
  }
  return out;
};

test('a dropped card leaves no rule-read talk unfinished', async () => {
  const low = await victim();
  const o = order({ low, refuses: false, complies: false });
  const { ok, rec } = await o.run();
  const mine = talksOf(rec).filter((t) => t.id === `rule-read:${low}`);
  assert.ok(mine.length, 'the talk is on the record');
  const open = mine.filter((t) => t.state !== 'confirmed');
  assert.ok(!(ok && rec.status === 'ready' && open.length),
    `ready while ${open.map((t) => `${t.id} is ${t.state}`).join()}`);
});

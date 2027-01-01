// A card step that dies while the ranker reads the reworked card has its
// talk on file: the next run takes it up with that work and reads it.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { runCardStep } from './lib/card-steps.mjs';
import { cardTalksKept } from './lib/card-talks-kept.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';
import { rankSystem } from './lib/concept-select.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { HAVE_ASK } from './lib/talks.mjs';

const RANKER = 'You ranked concept cards. Answer JSON only.';

/** One order whose first card the ranker fails until it is reworked, and
 * whose run stops, while `die`, as the ranker reads the rework. */
async function order(low) {
  const file = cardOrder();
  const { deps } = standInDeps(file);
  const seat = { die: true, reworked: false, reads: 0, low };
  let reviewing = false;
  const marked = (q, r) => {
    reviewing ||= /notes: stand-in score/.test(q.task);
    if (!reviewing || q.system !== rankSystem) return r;
    const body = JSON.parse(r.text);
    for (const [letter, s] of Object.entries(body.scores)) {
      const part = q.task.split(`[${letter}]\n`)[1].split('\n[')[0];
      if (seat.low && part.includes(seat.low) && !part.includes('Reworked: ')) {
        Object.assign(s, { reads: 1, hero: 1 });
      }
    }
    return { ...r, text: JSON.stringify(body) };
  };
  const ask = async (q) => {
    if (q.task.includes(HAVE_ASK)) return { text: had('I have it.') };
    if (q.task.startsWith(TALK_FORM.rule)) {
      return { text: ruled('rule.', false) };
    }
    const rework = q.task.includes('Ruling to follow');
    if (seat.reworked && q.system === RANKER) {
      seat.reads += 1;
      if (seat.die) throw new Error('the run stopped here');
      return { text: '{"settled":true,"words":"It is right now."}' };
    }
    const r = marked(q, await deps.ask(q));
    if (!rework) return r;
    seat.reworked = true;
    return { ...r, text: r.text.replace(/("motion"\s*:\s*")/,
      '$1Reworked: ') };
  };
  const run = () => runCardStep('concept-cards', { file,
    deps: { ...deps, ask }, jobNumber: 'job-1' });
  const kept = path.join(path.dirname(file), 'docs', 'cards-talks.json');
  return { seat, run, kept };
}

test('killed as the ranker reads: the talk is on file with the work',
  async () => {
    const first = await order();
    first.seat.die = false;
    assert.ok((await first.run()).ok);
    const docs = path.join(path.dirname(first.kept), 'concept-cards.json');
    const w = await order(JSON.parse(fs.readFileSync(docs, 'utf8'))
      .kept[0].filled.headline);
    const died = await w.run().catch((e) => ({ ok: false,
      message: e.message }));
    assert.equal(died.ok, false);
    assert.equal(w.seat.reads, 1, 'the rework was made and put to read');
    const talks = JSON.parse(fs.readFileSync(w.kept, 'utf8'));
    const ruledOn = talks.find((t) => t.turns.some((x) => x.made));
    assert.ok(ruledOn, 'the work not yet read is on file');
    w.seat.die = false;
    const r = await w.run();
    assert.equal(w.seat.reads, 2, 'read once more, by the next run');
    assert.ok(r.ok, r.message);
    assert.ok(!fs.existsSync(w.kept), 'gone once the record is filed');
  });

test('a kept talk older than the record does not hide it', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kept-talk-'));
  const file = path.join(dir, 'order.json');
  const talk = (id, ...at) => ({ id, turns: at.map((x) => ({ at: x })) });
  const was = cardTalksKept(file);
  was.save([talk('released', '1'), talk('ahead', '1', '2'),
    talk('tied', '1'), talk('alone', '1')]);
  const { filed } = cardTalksKept(file, [talk('released', '1', '2'),
    talk('ahead', '1'), talk('tied', '3'), talk('record', '1')]);
  const got = Object.fromEntries(filed.map((t) => [t.id,
    t.turns.map((x) => x.at).join()]));
  assert.equal(filed.length, 5, 'one copy of each talk');
  assert.deepEqual(got, { released: '1,2', ahead: '1,2', tied: '3',
    alone: '1', record: '1' });
});

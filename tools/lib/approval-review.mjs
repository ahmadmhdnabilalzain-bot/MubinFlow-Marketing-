// One seat's reading of a document (LEDGER 4rd), to its end: the consults
// it asks, the matters already ruled, and the stop where nothing new is said.
import { PERSON_WORDS } from './approvals.mjs';
import { answered, answerOpen, handUp, judged, openOf, raise, said, decided,
  ruledOn } from './approval-talks.mjs';
import { askConsult, askReview, STANCES } from './approval-asks.mjs';
import { ruledAlready } from './approval-same.mjs';

export function assertAgent(seat, agents) {
  if (PERSON_WORDS.includes(seat) || !agents.has(seat)) {
    throw new Error(`approval: "${seat}" is not an agent seat (4qp)`);
  }
}

export function file(run, rec) {
  const row = { artifact: run.artifact, at: run.now(), costUsd: 0,
    ...rec, decidedBy: rec.seat };
  run.records.push(row);
  return row;
}

/** The asker's next reading says what it made of the answer: it asks the
 * same colleague again, or has what it needs. */
async function heard(run, seat, r) {
  const t = openOf(run, 'approval-consult', seat);
  if (!t) return;
  const again = r.verdict === 'consult' && r.consult?.seat === t.to;
  await judged(run, t, { settled: !again, words: again ? r.consult.question
    : said(r.reasons) });
}

async function consult(run, seat, want) {
  const m = run.matrix.matters[run.matter];
  if (!m.consult.includes(want?.seat)) {
    throw new Error(`approval: ${seat} may not consult ${want?.seat}`);
  }
  assertAgent(want.seat, run.agents);
  const again = ruledOn(run, seat, want);
  if (again?.up) {
    await handUp(run, seat, again.up, want.question);
    await answerOpen(run, run.talks.at(-1));
  }
  if (again) return !again.stop;
  run.asked.add(`${want.seat}\n${want.question}`);
  const talk = openOf(run, 'approval-consult', seat)
    ?? await raise(run, 'approval-consult', seat, want.seat, want.question);
  const a = await askConsult(run, seat, want);
  await answered(run, talk, said(a.reasons));
  const rec = file(run, { kind: 'consult', seat: want.seat, asker: seat,
    question: want.question, verdict: a.stance, reasons: a.reasons ?? [],
    costUsd: a.costUsd ?? 0 });
  run.consults.push(rec);
  return true;
}

export const against = (run) => run.talks.filter((t) => t.stands === false
  && t.id.split(':')[1] === run.artifact).length;

/** One seat's review, to its end: 'approve', 'return' or 'doubt'. */
export async function review(run, seat) {
  for (;;) {
    // the rulings against the work that this reading comes after
    run.read = against(run);
    // a piece read unchanged since its ruled matter takes no new list
    const piece = `${seat}\n${run.work?.() ?? ''}`;
    const r = await askReview(run, seat,
      run.closing.has(piece) ? { closing: true } : {});
    const before = decided(run, seat);
    await heard(run, seat, r);
    // a ruling made just now is new: the seat reads once more
    if (r.verdict === 'consult' && decided(run, seat) > before) continue;
    const same = await ruledAlready(run, seat, r);
    if (same) {
      file(run, same);
      if (!run.closing.has(piece)) {
        run.closing.add(piece);
        continue;
      }
      // nothing but ruled matters: the seat's confirmation closes it
      return { verdict: 'approve', reasons: [same.confirm], ruled: true };
    }
    if (r.verdict !== 'consult') return r;
    if (!await consult(run, seat, r.consult)) return { stuck: true };
  }
}

export function disagree(run, verdict) {
  return run.consults.filter((c) => STANCES.includes(verdict)
    && c.verdict !== verdict);
}

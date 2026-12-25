// An approval run (LEDGER 4rd): the named seat approves, sends back with
// reasons, consults or doubts. A doubt, two returns or a consulted seat
// that disagrees takes the document to the next senior seat; the final one
// decides, and every decision is filed with its reasons. A seat is always
// an agent (4qp); the model call is injected (`ask`).
import { asksClient, freshRead, roadLine } from './second-read.mjs';
import { PERSON_WORDS, nextSeat, seatFor } from './approvals.mjs';
import { MARKETING_TALK_ROUNDS as ROUNDS }
  from '../../packages/contract/src/marketing-rounds.ts';
import { answered, answerOpen, finishTalks, handUp, heldTalks, judged, makerOf,
  openOf, raise, decided, ruledOn, said } from './approval-talks.mjs';

const VERDICTS = ['approve', 'return', 'doubt', 'consult'];
const STANCES = ['approve', 'return'];

function assertAgent(seat, agents) {
  if (PERSON_WORDS.includes(seat) || !agents.has(seat)) {
    throw new Error(`approval: "${seat}" is not an agent seat (4qp)`);
  }
}

function file(run, rec) {
  const row = { artifact: run.artifact, at: run.now(), costUsd: 0,
    ...rec, decidedBy: rec.seat };
  run.records.push(row);
  return row;
}

async function askConsult(run, seat, want) {
  const a = await run.ask({ kind: 'consult', seat: want.seat,
    asker: seat, artifact: run.artifact, question: want.question,
    positions: run.records });
  if (!STANCES.includes(a.stance)) {
    throw new Error(`approval: consult stance "${a.stance}" is not allowed`);
  }
  return a;
}

/** A review or a consult counts only with the seat's own words: asked
 * once more, then the run stops. A talk's other moves are settle's. */
const worded = (ask) => async (i) => {
  if (i.kind !== 'review' && i.kind !== 'consult') return ask(i);
  for (let n = 0; n < 2; n += 1) {
    const a = await ask(i);
    // an answer that is no verdict is refused as such, further on
    const known = i.kind === 'consult' ? STANCES.includes(a.stance)
      : VERDICTS.includes(a.verdict);
    const own = a.verdict === 'consult' ? [a.consult?.question] : a.reasons;
    if (!known || said(own)) {
      return a;
    }
  }
  throw new Error(`approval: ${i.seat} gave no words of its own`);
};

/** The asker's next reading says what it made of the answer: it asks the
 * same colleague again, or has what it needs. */
async function heard(run, seat, r) {
  const t = openOf(run, 'approval-consult', seat);
  if (!t) return;
  const again = r.verdict === 'consult' && r.consult?.seat === t.to;
  await judged(run, t, { settled: !again, words: again ? r.consult.question
    : said(r.reasons) });
}

/** False where the review can go no further on it. */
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

function escalate(run, seat, why) {
  const up = nextSeat(run.matrix, seat);
  file(run, { kind: 'escalation', seat, to: up, verdict: 'escalate',
    reasons: [why] });
  return up;
}

/** One seat's review, to its end: 'approve', 'return' or 'doubt'. */
async function review(run, seat) {
  for (;;) {
    const r = await run.ask({ kind: 'review', seat, artifact: run.artifact,
      positions: run.records, consults: run.consults });
    if (!VERDICTS.includes(r.verdict)) {
      throw new Error(`approval: verdict "${r.verdict}" is not allowed`);
    }
    const before = decided(run, seat);
    await heard(run, seat, r);
    if (r.verdict !== 'consult') return r;
    // a ruling made just now is new: the seat reads once more
    if (decided(run, seat) > before) continue;
    if (!await consult(run, seat, r.consult)) return { stuck: true };
  }
}

function disagree(run, verdict) {
  return run.consults.filter((c) => STANCES.includes(verdict)
    && c.verdict !== verdict);
}

/** The seat passed it: its own open points are settled by that. */
async function passed(run, seat, words) {
  for (const channel of ['approval-return', 'second-read']) {
    await judged(run, openOf(run, channel, seat),
      { settled: true, words });
  }
}

/** The seat sends it back: the same talk asks again, or one opens. */
async function sentBack(run, seat, reasons) {
  const words = said(reasons);
  const t = openOf(run, 'approval-return', seat);
  if (!t) return raise(run, 'approval-return', seat, run.maker, words);
  await judged(run, t, { settled: false, words });
  return openOf(run, 'approval-return', seat);
}

const remade = (run, seat) => answerOpen(run,
  openOf(run, 'approval-return', seat));

async function atSeat(run, seat) {
  const top = nextSeat(run.matrix, seat) === null;
  let returns = run.prior(seat);
  run.consults = [];
  if (!top && returns >= ROUNDS) {
    return { up: escalate(run, seat, `${returns} returns`) };
  }
  for (;;) {
    const r = await review(run, seat);
    if (r.stuck) return { stuck: seat };
    const bad = disagree(run, r.verdict);
    const base = { seat, reasons: r.reasons ?? [], costUsd: r.costUsd ?? 0,
      consults: run.consults.map((c) => ({ seat: c.seat,
        question: c.question, stance: c.verdict, reasons: c.reasons })) };
    if (!top && (r.verdict === 'doubt' || bad.length > 0)) {
      file(run, { kind: 'review', verdict: r.verdict, ...base });
      const why = bad.length > 0
        ? `disagreement with ${bad.map((c) => c.seat).join(', ')}` : 'doubt';
      await handUp(run, seat, nextSeat(run.matrix, seat),
        said(base.reasons));
      return { up: escalate(run, seat, why) };
    }
    if (r.verdict === 'approve') {
      file(run, { kind: 'approval', verdict: 'approve', ...base });
      await passed(run, seat, said(base.reasons));
      return { signed: seat };
    }
    file(run, { kind: 'return', verdict: 'return', ...base });
    returns++;
    await sentBack(run, seat, base.reasons);
    if (run.stopOnReturn) return { returned: seat };
    await run.rework(run.artifact, r.reasons ?? [], seat);
    await remade(run, seat);
    run.consults = [];
    run.asked.clear();
    if (returns >= ROUNDS) {
      if (top) return { held: seat };
      return { up: escalate(run, seat, `${returns} returns`) };
    }
  }
}

/** Nothing new is asked: the review stops, held. */
async function stuck(run, seat) {
  await finishTalks(run);
  return { status: 'held', by: seat, records: run.records,
    why: 'asks again what was already ruled or answered' };
}

/** The final seat sent it back for the last time: the shared fresh read
 * picks a road, the maker takes it, and the same seat reads once more at
 * the same bar (LEDGER 4er). */
async function afterHold(run, seat, opts) {
  const why = run.records.flatMap((x) => (x.kind === 'return'
    ? x.reasons : []));
  const { choice, second } = await freshRead({ artifact: run.artifact,
    seat, order: opts.order, body: opts.body, brief: opts.brief,
    reasons: why, root: opts.root, job: opts.job, ask: opts.secondRead });
  const end = (status, more) => ({ status, by: seat,
    records: run.records, ...more });
  if (second) {
    await finishTalks(run);
    return end('held', { secondStop: true });
  }
  if (choice.road === 'ask-client') {
    return end('ask-client', { why: asksClient(choice) });
  }
  const talk = await raise(run, 'second-read', seat, run.maker,
    roadLine(seat, choice));
  await run.rework(run.artifact, [roadLine(seat, choice), ...why], seat);
  await answerOpen(run, talk);
  await remade(run, seat);
  run.consults = [];
  run.asked.clear();
  const r = await review(run, seat);
  if (r.stuck) return stuck(run, seat);
  const ok = r.verdict === 'approve';
  if (ok) await passed(run, seat, said(r.reasons));
  else await judged(run, openOf(run, 'second-read', seat), { settled: false,
    words: said(r.reasons) });
  file(run, { kind: ok ? 'approval' : 'return', seat,
    verdict: ok ? 'approve' : 'return', reasons: r.reasons ?? [],
    costUsd: r.costUsd ?? 0, consults: [] });
  await finishTalks(run);
  return ok ? end('signed-off') : end('held', { secondStop: true });
}

/** A talk left open by an earlier run is answered now by the seat it
 * waits for. A matter handed up waits for the seat above's own words. */
async function takenUp(run) {
  for (const t of heldTalks(run.talks, run.artifact)) {
    if (t.state !== 'open' || t.id.includes(':up:')) continue;
    const colleague = t.channel === 'approval-consult';
    if (!colleague) { await answerOpen(run, t); continue; }
    const a = await askConsult(run, t.asker,
      { seat: t.to, question: t.turns.at(-1).text });
    await answered(run, t, said(a.reasons));
  }
}

/** Run the approval of one artefact. Resolves to { status, by, records }:
 * 'signed-off' by the seat that approved, 'held' by the final seat
 * when it too sent the document back three times (no person is asked), or
 * 'returned' when `stopOnReturn` ends the run at the first send-back (the
 * maker remakes, then the approval is run again; `prior(seat)` counts the
 * returns of earlier runs, so they still count towards going up). */
export async function approve(opts) {
  const { artifact, matrix, ask, rework, agents } = opts;
  const matter = Object.keys(matrix.matters).find(
    (k) => matrix.matters[k].artifacts.includes(artifact))
    ?? matrix.decisions?.[artifact];
  const run = { artifact, matrix, ask: worded(ask), matter,
    agents: new Set(agents),
    rework: rework ?? (async () => {}), records: [], consults: [],
    asked: new Set(), work: opts.work,
    stopOnReturn: opts.stopOnReturn === true,
    prior: opts.prior ?? (() => 0),
    now: opts.now ?? (() => new Date().toISOString()),
    maker: opts.maker ?? makerOf(artifact), talks: opts.talks ?? [],
    save: opts.save,
    open: (id) => run.talks.find((t) => t.id === id) };
  await takenUp(run);
  let seat = seatFor(matrix, artifact);
  for (let hops = 0; seat !== null && hops < 8; hops++) {
    assertAgent(seat, run.agents);
    const r = await atSeat(run, seat);
    // a decision of the seat above answers what was handed up to it, in
    // the words of its own review; an escalation's are the code's
    const own = run.records.findLast((x) => x.seat === seat
      && x.kind !== 'escalation' && x.kind !== 'consult');
    for (const t of heldTalks(run.talks, artifact).filter((x) => x.to === seat
      && x.id.includes(':up:'))) {
      if (own) await answered(run, t, said(own.reasons));
    }
    if (r.returned) return { status: 'returned', by: r.returned,
      records: run.records };
    if (r.stuck) return stuck(run, r.stuck);
    if (r.held && opts.secondRead) return afterHold(run, r.held, opts);
    if (r.signed || r.held) {
      await finishTalks(run);
      return { status: r.signed ? 'signed-off' : 'held',
        by: r.signed ?? r.held, records: run.records };
    }
    seat = r.up;
  }
  throw new Error(`approval: ${artifact} ran out of seats`);
}

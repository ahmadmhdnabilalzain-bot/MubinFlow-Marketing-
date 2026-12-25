// An approval run (LEDGER 4rd): the seat the matrix names reviews a
// document that is ready. It approves, sends it back with reasons,
// consults another seat (the answer is filed), or doubts. A doubt, two
// returns, or a consulted seat that disagrees with its decision sends
// the document up to the next senior seat; the final seat decides. Every
// decision is filed with the seat, the reasons and any consult. A seat
// is always an agent (4qp); the model call is injected (`ask`).
import { asksClient, freshRead, roadLine } from './second-read.mjs';
import { PERSON_WORDS, nextSeat, seatFor } from './approvals.mjs';
import { answered, finishTalks, handUp, heldTalks, judged, makerOf, openOf,
  raise } from './approval-talks.mjs';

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

/** The asker's next reading says what it made of the answer: it asks the
 * same colleague again, or has what it needs. */
async function heard(run, seat, r, over) {
  const t = openOf(run, 'approval-consult', seat);
  if (!t || (r.verdict === 'consult' && over)) return;
  const again = r.verdict === 'consult' && r.consult?.seat === t.to;
  await judged(run, t, { settled: !again, words: again ? r.consult.question
    : (r.reasons ?? []).join('; ') || r.verdict });
}

async function consult(run, seat, want) {
  const m = run.matrix.matters[run.matter];
  if (!m.consult.includes(want?.seat)) {
    throw new Error(`approval: ${seat} may not consult ${want?.seat}`);
  }
  assertAgent(want.seat, run.agents);
  const talk = openOf(run, 'approval-consult', seat)
    ?? await raise(run, 'approval-consult', seat, want.seat, want.question);
  const a = await askConsult(run, seat, want);
  await answered(run, talk, (a.reasons ?? []).join('; ') || a.stance);
  const rec = file(run, { kind: 'consult', seat: want.seat, asker: seat,
    question: want.question, verdict: a.stance, reasons: a.reasons ?? [],
    costUsd: a.costUsd ?? 0 });
  run.consults.push(rec);
}

function escalate(run, seat, why) {
  const up = nextSeat(run.matrix, seat);
  file(run, { kind: 'escalation', seat, to: up, verdict: 'escalate',
    reasons: [why] });
  return up;
}

/** One seat's review, to its end: 'approve', 'return' or 'doubt'. */
async function review(run, seat) {
  const max = run.matrix.maxConsults;
  for (let i = 0; ; i++) {
    const r = await run.ask({ kind: 'review', seat, artifact: run.artifact,
      positions: run.records, consults: run.consults, canConsult: i < max });
    if (!VERDICTS.includes(r.verdict)) {
      throw new Error(`approval: verdict "${r.verdict}" is not allowed`);
    }
    await heard(run, seat, r, i >= max);
    if (r.verdict !== 'consult' || i >= max) return r;
    await consult(run, seat, r.consult);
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
  const words = reasons.join('; ') || 'sent back';
  const t = openOf(run, 'approval-return', seat);
  if (!t) return raise(run, 'approval-return', seat, run.maker, words);
  await judged(run, t, { settled: false, words });
  return openOf(run, 'approval-return', seat);
}

const remade = (run, seat) => answered(run,
  openOf(run, 'approval-return', seat), 'The version now on file is my '
  + 'answer to your reasons.');

async function atSeat(run, seat) {
  const top = nextSeat(run.matrix, seat) === null;
  let returns = run.prior(seat);
  run.consults = [];
  if (!top && returns >= run.matrix.maxReturns) {
    return { up: escalate(run, seat, `${returns} returns`) };
  }
  for (;;) {
    const r = await review(run, seat);
    const bad = disagree(run, r.verdict);
    const base = { seat, reasons: r.reasons ?? [], costUsd: r.costUsd ?? 0,
      consults: run.consults.map((c) => ({ seat: c.seat,
        question: c.question, stance: c.verdict, reasons: c.reasons })) };
    if (!top && (r.verdict === 'doubt' || bad.length > 0)) {
      file(run, { kind: 'review', verdict: r.verdict, ...base });
      const why = bad.length > 0
        ? `disagreement with ${bad.map((c) => c.seat).join(', ')}` : 'doubt';
      await handUp(run, seat, nextSeat(run.matrix, seat),
        `${why}. ${base.reasons.join('; ')}`);
      return { up: escalate(run, seat, why) };
    }
    if (r.verdict === 'approve') {
      file(run, { kind: 'approval', verdict: 'approve', ...base });
      await passed(run, seat, base.reasons.join('; ') || 'approved');
      return { signed: seat };
    }
    file(run, { kind: 'return', verdict: 'return', ...base });
    returns++;
    await sentBack(run, seat, base.reasons);
    if (run.stopOnReturn) return { returned: seat };
    await run.rework(run.artifact, r.reasons ?? [], seat);
    await remade(run, seat);
    run.consults = [];
    if (returns >= run.matrix.maxReturns) {
      if (top) return { held: seat };
      return { up: escalate(run, seat, `${returns} returns`) };
    }
  }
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
  await answered(run, talk, 'I took that road; the version now on file '
    + 'is my answer.');
  await remade(run, seat);
  run.consults = [];
  const r = await review(run, seat);
  const ok = r.verdict === 'approve';
  if (ok) await passed(run, seat, (r.reasons ?? []).join('; ') || 'approved');
  else await judged(run, openOf(run, 'second-read', seat), { settled: false,
    words: (r.reasons ?? []).join('; ') || r.verdict });
  file(run, { kind: ok ? 'approval' : 'return', seat,
    verdict: ok ? 'approve' : 'return', reasons: r.reasons ?? [],
    costUsd: r.costUsd ?? 0, consults: [] });
  await finishTalks(run);
  return ok ? end('signed-off') : end('held', { secondStop: true });
}

/** A talk left open by an earlier run is answered by what stands now. A
 * matter handed up waits for the seat above's own words. */
async function takenUp(run) {
  for (const t of heldTalks(run.talks, run.artifact)) {
    if (t.state !== 'open' || t.id.includes(':up:')) continue;
    const colleague = t.channel === 'approval-consult';
    const a = colleague && await askConsult(run, t.asker,
      { seat: t.to, question: t.turns.at(-1).text });
    await answered(run, t, a ? (a.reasons ?? []).join('; ') || a.stance
      : 'The version now on file is my answer.');
  }
}

/** Run the approval of one artefact. Resolves to { status, by, records }:
 * 'signed-off' by the seat that approved, 'held' by the final seat
 * when it too sent the document back twice (no person is asked), or
 * 'returned' when `stopOnReturn` ends the run at the first send-back (the
 * maker remakes, then the approval is run again; `prior(seat)` counts the
 * returns of earlier runs, so two returns still send it up). */
export async function approve(opts) {
  const { artifact, matrix, ask, rework, agents } = opts;
  const matter = Object.keys(matrix.matters).find(
    (k) => matrix.matters[k].artifacts.includes(artifact))
    ?? matrix.decisions?.[artifact];
  const run = { artifact, matrix, ask, agents: new Set(agents), matter,
    rework: rework ?? (async () => {}), records: [], consults: [],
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
    // a decision of the seat above answers what was handed up to it
    for (const t of heldTalks(run.talks, artifact).filter((x) => x.to === seat
      && x.id.includes(':up:'))) {
      await answered(run, t, run.records.at(-1).reasons.join('; ')
        || run.records.at(-1).verdict);
    }
    if (r.returned) return { status: 'returned', by: r.returned,
      records: run.records };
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

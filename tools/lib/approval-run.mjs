// An approval run (LEDGER 4rd): the seat the matrix names reviews a
// document that is ready. It approves, sends it back with reasons,
// consults another seat (the answer is filed), or doubts. A doubt, two
// returns, or a consulted seat that disagrees with its decision sends
// the document up to the next senior seat; the final seat decides. Every
// decision is filed with the seat, the reasons and any consult. A seat
// is always an agent (4qp); the model call is injected (`ask`).
import { asksClient, freshRead, roadLine } from './second-read.mjs';
import { PERSON_WORDS, nextSeat, seatFor } from './approvals.mjs';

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

async function consult(run, seat, want) {
  const m = run.matrix.matters[run.matter];
  if (!m.consult.includes(want?.seat)) {
    throw new Error(`approval: ${seat} may not consult ${want?.seat}`);
  }
  assertAgent(want.seat, run.agents);
  const a = await run.ask({ kind: 'consult', seat: want.seat,
    asker: seat, artifact: run.artifact, question: want.question,
    positions: run.records });
  if (!STANCES.includes(a.stance)) {
    throw new Error(`approval: consult stance "${a.stance}" is not allowed`);
  }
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
    if (r.verdict !== 'consult' || i >= max) return r;
    await consult(run, seat, r.consult);
  }
}

function disagree(run, verdict) {
  return run.consults.filter((c) => STANCES.includes(verdict)
    && c.verdict !== verdict);
}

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
      return { up: escalate(run, seat, bad.length > 0
        ? `disagreement with ${bad.map((c) => c.seat).join(', ')}`
        : 'doubt') };
    }
    if (r.verdict === 'approve') {
      file(run, { kind: 'approval', verdict: 'approve', ...base });
      return { signed: seat };
    }
    file(run, { kind: 'return', verdict: 'return', ...base });
    returns++;
    if (run.stopOnReturn) return { returned: seat };
    await run.rework(run.artifact, r.reasons ?? [], seat);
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
  if (second) return end('held', { secondStop: true });
  if (choice.road === 'ask-client') {
    return end('ask-client', { why: asksClient(choice) });
  }
  await run.rework(run.artifact, [roadLine(seat, choice), ...why], seat);
  run.consults = [];
  const r = await review(run, seat);
  const ok = r.verdict === 'approve';
  file(run, { kind: ok ? 'approval' : 'return', seat,
    verdict: ok ? 'approve' : 'return', reasons: r.reasons ?? [],
    costUsd: r.costUsd ?? 0, consults: [] });
  return ok ? end('signed-off') : end('held', { secondStop: true });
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
    now: opts.now ?? (() => new Date().toISOString()) };
  let seat = seatFor(matrix, artifact);
  for (let hops = 0; seat !== null && hops < 8; hops++) {
    assertAgent(seat, run.agents);
    const r = await atSeat(run, seat);
    if (r.signed) return { status: 'signed-off', by: r.signed,
      records: run.records };
    if (r.returned) return { status: 'returned', by: r.returned,
      records: run.records };
    if (r.held) return opts.secondRead ? afterHold(run, r.held, opts)
      : { status: 'held', by: r.held, records: run.records };
    seat = r.up;
  }
  throw new Error(`approval: ${artifact} ran out of seats`);
}

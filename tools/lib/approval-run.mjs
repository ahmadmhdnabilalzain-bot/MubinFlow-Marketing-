// An approval run (LEDGER 4rd): the named seat approves, sends back with
// reasons, consults or doubts. A doubt, two returns or a consulted seat
// that disagrees takes the document to the next senior seat; the final one
// decides, and every decision is filed with its reasons. A seat is always
// an agent (4qp); the model call is injected (`ask`).
import { heldRow } from './held-row.mjs';
import { asksClient, freshRead, roadLine } from './second-read.mjs';
import { PERSON_WORDS, nextSeat, seatFor } from './approvals.mjs';
import { MARKETING_TALK_ROUNDS as ROUNDS }
  from '../../packages/contract/src/marketing-rounds.ts';
import { answered, answerOpen, finishTalks, handUp, heldTalks, judged, makerOf,
  actOn, openOf, raise, said, waiting, decided, ruledOn }
  from './approval-talks.mjs';
import { askConsult, askReview, STANCES, Unclear } from './approval-asks.mjs';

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

function escalate(run, seat, why) {
  const up = nextSeat(run.matrix, seat);
  file(run, { kind: 'escalation', seat, to: up, verdict: 'escalate',
    reasons: [why] });
  return up;
}

const against = (run) => run.talks.filter((t) => t.stands === false
  && t.id.split(':')[1] === run.artifact).length;

/** One seat's review, to its end: 'approve', 'return' or 'doubt'. */
async function review(run, seat) {
  for (;;) {
    // the rulings against the work that this reading comes after
    run.read = against(run);
    const r = await askReview(run, seat);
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
    // where the manager ruled, the ruling is what the maker works to
    if (waiting(run).length) await actOnAll(run);
    else await run.rework(run.artifact, r.reasons ?? [], seat);
    await remade(run, seat);
    run.consults = [];
    run.asked.clear();
    if (returns >= ROUNDS) {
      if (top) return { held: seat };
      return { up: escalate(run, seat, `${returns} returns`) };
    }
  }
}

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
  const run = { artifact, matrix, ask, matter,
    agents: new Set(agents),
    rework: rework ?? (async () => {}), work: opts.work ?? (() => null),
    records: [], consults: [], asked: new Set(),
    stopOnReturn: opts.stopOnReturn === true,
    prior: opts.prior ?? (() => 0),
    now: opts.now ?? (() => new Date().toISOString()),
    maker: opts.maker ?? makerOf(artifact), talks: opts.talks ?? [],
    save: opts.save,
    open: (id) => run.talks.find((t) => t.id === id) };
  try {
    return finished(run, opts, await climb(run, opts));
  } catch (e) {
    if (!(e instanceof Unclear)) throw e;
    // nothing goes back on a bare verdict: the matter waits
    run.records.push(heldRow({ order: opts.order, matter: run.artifact,
      seat: e.seat, why: `${run.artifact} is held: ${e.message}`,
      at: run.now() }));
    return { status: 'held', by: e.seat, records: run.records };
  }
}

const actOnAll = async (run) => {
  for (const t of waiting(run)) await actOn(run, t);
};

/** A ruling an earlier run left unacted is taken up first: the maker
 * acts on it, and where the run stops at a return it stops here. */
async function ruledBefore(run) {
  const due = waiting(run);
  await actOnAll(run);
  return due.length && run.stopOnReturn && !waiting(run).length
    ? { status: 'returned', by: due[0].asker, records: run.records }
    : undefined;
}

/** Nothing is signed off while a talk on it is unfinished. */
function finished(run, opts, r) {
  const [left] = heldTalks(run.talks, run.artifact);
  const unread = against(run) > (run.read ?? 0);
  if (r.status !== 'signed-off' || (!left && !unread)) return r;
  const records = r.records.filter((x) => x.kind !== 'approval');
  records.push(heldRow({ order: opts.order, matter: run.artifact,
    seat: left?.to ?? r.by, at: run.now(), why: left
      ? `${run.artifact} is held: ${left.to} has not finished talk ${left.id}`
      : `${run.artifact} is held: the ruling against it came after ${r.by} `
        + 'last read it' }));
  return { status: 'held', by: left?.to ?? r.by, records };
}

async function climb(run, opts) {
  const { artifact, matrix } = run;
  await takenUp(run);
  const back = await ruledBefore(run);
  if (back) return back;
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

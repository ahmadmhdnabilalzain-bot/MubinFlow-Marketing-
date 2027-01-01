// An approval run (LEDGER 4rd): the named seat approves, sends back with
// reasons, consults or doubts. A doubt, two returns or a consulted seat
// that disagrees takes the document to the next senior seat; the final one
// decides, and every decision is filed with its reasons. A seat is always
// an agent (4qp); the model call is injected (`ask`).
import { handInWhy } from './hand-in.mjs';
import { atHome } from './talk-home.mjs';
import { heldRow } from './held-row.mjs';
import { freshRead, roadLine } from './second-read.mjs';
import { nextSeat, seatFor } from './approvals.mjs';
import { MARKETING_TALK_ROUNDS as ROUNDS }
  from '../../packages/contract/src/marketing-rounds.ts';
import { answered, answerOpen, finishTalks, handUp, heldTalks, judged,
  makerOf, actOn, openOf, raise, said, waiting, finishPiece, leftRuled }
  from './approval-talks.mjs';
import { talkProblems } from './talks.mjs';
import { meetHandedBack } from './approval-back.mjs';
import { unsettled } from './talk-state.mjs';
import { against, assertAgent, disagree, file, review }
  from './approval-review.mjs';
import { askConsult, Unclear } from './approval-asks.mjs';

function escalate(run, seat, why) {
  const up = nextSeat(run.matrix, seat);
  file(run, { kind: 'escalation', seat, to: up, verdict: 'escalate',
    reasons: [why] });
  return up;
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
    const bad = r.ruled ? [] : disagree(run, r.verdict);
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
      file(run, { kind: 'approval', verdict: 'approve', ...base,
        ...(r.handed && { handed: r.handed }) });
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
    seat, body: opts.body, brief: opts.brief,
    reasons: why, root: opts.root, job: opts.job, ask: opts.secondRead });
  if (second) return secondStop(run, seat);
  const talk = await raise(run, 'second-read', seat, run.maker,
    roadLine(seat, choice));
  await run.rework(run.artifact, [roadLine(seat, choice), ...why], seat);
  await answerOpen(run, talk);
  await remade(run, seat);
  run.consults = [];
  run.asked.clear();
  return lastRead(run, seat);
}

const secondReadOf = (run) => run.talks.findLast((t) => t.channel
  === 'second-read' && t.id.split(':')[1] === run.artifact);

/** The second read ends in a stop, kept on its talk: how far it had got
 * tells a later answer from the words already heard. */
async function secondStop(run, seat) {
  await finishTalks(run);
  const t = secondReadOf(run);
  if (t) t.readStopped = t.turns.length;
  await run.save?.();
  return { status: 'held', by: seat, records: run.records,
    secondStop: true };
}

/** After a stop nothing is bought again: only an answer to its hold, filed
 * on the talk, has the seat read once more. */
async function readAgain(run, t) {
  if (t.turns.slice(t.readStopped).some((x) => x.released)) {
    return lastRead(run, t.asker);
  }
  return { status: 'held', by: t.asker, records: run.records,
    secondStop: true };
}

/** A run that died on the road the second read picked goes on from there:
 * the seats that returned the document are not asked again. */
async function onRoad(run, t) {
  if (t.state === 'open') {
    await run.rework(run.artifact, [t.turns[0].text], t.asker);
    await answerOpen(run, t);
    await remade(run, t.asker);
  }
  return lastRead(run, t.asker);
}

async function lastRead(run, seat) {
  const r = await review(run, seat);
  if (r.stuck) return stuck(run, seat);
  const ok = r.verdict === 'approve';
  if (ok) await passed(run, seat, said(r.reasons));
  else await judged(run, openOf(run, 'second-read', seat), { settled: false,
    words: said(r.reasons) });
  file(run, { kind: ok ? 'approval' : 'return', seat,
    verdict: ok ? 'approve' : 'return', reasons: r.reasons ?? [],
    costUsd: r.costUsd ?? 0, consults: [] });
  if (!ok) return secondStop(run, seat);
  // the stop is over: a later piece gets the whole road again
  const t = secondReadOf(run);
  if (t) delete t.readStopped;
  await finishTalks(run);
  await run.save?.();
  return { status: 'signed-off', by: seat, records: run.records };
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

/** The seats an earlier run held for deciding nothing, each with what was
 * missing, until it says something that counts. */
function unclearOf(opts) {
  const seats = new Map();
  for (const x of opts.heldAt?.on?.approvals ?? []) {
    if (x.kind === 'held' && x.matter === opts.artifact && x.unclear) {
      seats.set(x.seat, x.unclear);
    } else if (x.artifact === opts.artifact) seats.delete(x.seat);
  }
  return seats;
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
    // no maker here: a ruled piece waits for its maker to hand it in
    handIn: !rework, files: opts.files,
    records: [], consults: [], asked: new Set(), closing: new Set(),
    stopOnReturn: opts.stopOnReturn === true,
    prior: opts.prior ?? (() => 0),
    now: opts.now ?? (() => new Date().toISOString()),
    maker: opts.maker ?? makerOf(artifact), talks: opts.talks ?? [],
    save: opts.save, order: opts.order, unclear: unclearOf(opts),
    // where the talks' held rows are kept, where the caller has a place
    rows: opts.heldAt ?? { on: {} },
    open: (id) => run.talks.find((t) => t.id === id) };
  if (opts.heldAt) atHome(run.talks, { ...opts.heldAt, job: opts.order });
  try {
    return await finished(run, opts, await climb(run, opts));
  } catch (e) {
    if (!(e instanceof Unclear)) throw e;
    // nothing goes back on a bare verdict: the matter waits
    run.records.push(heldRow({ order: opts.order, matter: run.artifact,
      seat: e.seat, why: `${run.artifact} is held: ${e.message}`,
      at: run.now(), ...e.unclear && { unclear: e.unclear } }));
    return { status: 'held', by: e.seat, records: run.records };
  }
}

const actOnAll = async (run) => {
  for (const t of waiting(run)) await actOn(run, t);
};

/** The seat a talk on the piece waits for where it holds; its row is
 * then among the records. */
async function talkHeld(run) {
  try {
    await finishPiece(run);
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
    const had = run.records.some((x) => x.matter === e.held.matter);
    if (!had) run.records.push(e.held);
    return e.held.seat;
  }
  return undefined;
}

const heldBy = (run, by) => ({ status: 'held', by, records: run.records });

/** The one row of each ruled piece the program cannot make: the maker, the
 * ruling whole and the command that hands the new piece in, on the clock. */
function handRows(run, opts) {
  if (!run.handIn) return [];
  const ruledOn = waiting(run).filter((t) => t.stands === false);
  for (const t of ruledOn) {
    if (run.records.some((x) => x.matter === t.id)) continue;
    run.records.push(heldRow({ order: opts.order, matter: t.id,
      seat: run.maker, at: run.now(), clock: true,
      why: handInWhy(t, run.maker) }));
  }
  return ruledOn;
}

/** A ruled talk an earlier run left unfinished is taken up first, and
 * nothing else is bought until it is finished: the missing confirmation is
 * asked, then the maker acts. Where the run stops at a return it stops
 * here; else the talk holds the piece with its reason. */
async function ruledBefore(run, opts) {
  await meetHandedBack(run);
  const first = await talkHeld(run);
  if (first) return heldBy(run, first);
  const due = waiting(run);
  await actOnAll(run);
  const owed = handRows(run, opts);
  if (owed.length) return heldBy(run, run.maker);
  // handed in: the same judge reads the new piece in this run
  if (run.handIn && due.length) return undefined;
  const left = leftRuled(run);
  if (left) {
    const by = await talkHeld(run);
    if (by) return heldBy(run, by);
    run.records.push(heldRow({ order: opts.order, matter: run.artifact,
      seat: left.to, at: run.now(),
      why: `${run.artifact} is held: ${talkProblems([left])[0]}` }));
    return heldBy(run, left.to);
  }
  return due.length && run.stopOnReturn
    ? { status: 'returned', by: due[0].asker, records: run.records }
    : undefined;
}

/** Held is never silent: where no talk or seat has filed a row, the piece
 * gets one, so the alarm goes out and its release reads it again. */
function withRow(run, opts, r) {
  if (run.records.some((x) => x.kind === 'held')) return r;
  run.records.push(heldRow({ order: opts.order, matter: run.artifact,
    seat: r.by, at: run.now(), why: `${run.artifact} is held: `
      + (r.why ?? `${r.by} sent it back for the last time`) }));
  return r;
}

/** Nothing is signed off while a talk on it is unfinished. */
async function finished(run, opts, r) {
  const by = await talkHeld(run);
  if (!by && handRows(run, opts).length) return heldBy(run, run.maker);
  const [left] = heldTalks(run.talks, run.artifact);
  const unread = against(run) > (run.read ?? 0);
  const signed = r.status === 'signed-off';
  if (!by && (!signed || (!left && !unread))) {
    return r.status === 'held' ? withRow(run, opts, r) : r;
  }
  const records = run.records.filter((x) => x.kind !== 'approval');
  // a held talk has its row already
  if (!by) {
    records.push(heldRow({ order: opts.order, matter: run.artifact,
      seat: left?.to ?? r.by, at: run.now(), why: left
        ? `${run.artifact} is held: ${left.to} has not finished talk `
          + left.id
        : `${run.artifact} is held: the ruling against it came after `
          + `${r.by} last read it` }));
  }
  return { status: 'held', by: by ?? left?.to ?? r.by, records };
}

async function climb(run, opts) {
  const { artifact, matrix } = run;
  const back = await ruledBefore(run, opts);
  if (back) return back;
  const road = secondReadOf(run);
  if (road && road.readStopped === undefined && unsettled(road)) {
    return onRoad(run, road);
  }
  await takenUp(run);
  const read = secondReadOf(run);
  if (read?.readStopped !== undefined) return readAgain(run, read);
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

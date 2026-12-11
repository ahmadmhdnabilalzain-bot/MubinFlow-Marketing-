// `piece_make`: one piece of the stored plan, by its id (round 69, C3).
// Refused unless the month is paid and the piece's cost line stands;
// the maker stops before it spends more than the cost sheet. A make
// answers at once with a job; the finished file, the gate result and
// the spend are kept with the job, and `wait` has its result.
import {
  MARKETING_CHAIN_MAKERS, marketingChainKey,
  type MarketingPieceJob, type MarketingPieceMakeInput,
} from "@payroll/contract";
import { marketingOk } from "../ports";
import { marketingKeyedId } from "./common";
import { marketingSpendGate } from "./pay-month";
import { chainDoor, CHAIN_NOTICE } from "./toolhost-chain";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Input = MarketingPieceMakeInput;
type Kind = keyof typeof MARKETING_CHAIN_MAKERS;
type Plan = { specs?: { id: string; kind: Kind }[] };
type Cost = { pieces?: { id: string; costAedMicros: number }[] };

/** The work of each host, by its options: a make in the process that
 * answered; a restart leaves the stored job, which `wait` reports. */
const WORK = new WeakMap<object, Map<string, Promise<unknown>>>();
const workOf = (env: MarketingToolEnv) => {
  let m = WORK.get(env.opts);
  if (!m) WORK.set(env.opts, m = new Map());
  return m;
};

async function jobsOf(env: MarketingToolEnv, i: Input) {
  const l = await env.ports.store.list(env.run.client, "piece-job",
    (j) => j.month === i.month && j.piece === i.piece);
  return l.ok ? l.records.map((r) => r.record) : [];
}

/** `piece_make`. */
export async function marketingToolPieceMake(env: MarketingToolEnv,
  i: Input): Promise<MarketingToolAnswer> {
  const early = chainDoor(env, "piece_make", i.client);
  if (early) return early;
  return i.act === "wait" ? waitFor(env, i) : begin(env, i);
}

async function begin(env: MarketingToolEnv, i: Input):
  Promise<MarketingToolAnswer> {
  const { ports, run } = env;
  const rec = await ports.store.get(run.client, "chain-record",
    marketingChainKey({ client: run.client, month: i.month }));
  if (!rec.ok || rec.record.state !== "complete") {
    return marketingToolNo(rec.ok ? "not-ready" : "no-such-document",
      "the month has no complete chain record: run social_chain first");
  }
  const spec = ((rec.record.record as { plan?: Plan }).plan?.specs ?? [])
    .find((s) => s.id === i.piece);
  const sheet = ((rec.record.record as { cost?: Cost }).cost?.pieces ?? [])
    .find((s) => s.id === i.piece);
  if (!spec || !sheet) {
    return marketingToolNo("bad-input", "the stored plan has no such piece");
  }
  const who = MARKETING_CHAIN_MAKERS[spec.kind];
  if (who !== run.agent) {
    return marketingToolNo("not-your-task", `a ${spec.kind} is made by `
      + `the ${who}`);
  }
  const had = await jobsOf(env, i);
  const same = had.find((j) => j.key === i.key)
    ?? had.find((j) => j.state === "done" || j.state === "running");
  if (same) return answer(same, true);
  return start(env, i, rec.record.record, sheet.costAedMicros, had);
}

async function start(env: MarketingToolEnv, i: Input, record: unknown,
  sheet: number, had: MarketingPieceJob[]): Promise<MarketingToolAnswer> {
  const { ports, run } = env;
  const paid = await marketingSpendGate(ports.store)(run.client, i.month);
  if (!paid.ok) return marketingToolNo("not-ready", paid.reason);
  const spent = had.reduce((n, j) => n + j.spendMicros, 0);
  if (spent > 0) {
    return marketingToolNo("make-refused", `spend: ${spent} AED micros `
      + `were spent on this piece of a sheet of ${sheet}: another try is a `
      + "call for the account manager, not a second spend");
  }
  const make = env.opts.chain?.make;
  if (!make) return marketingToolNo("not-connected", "making a piece is "
    + `not switched on: ${env.opts.chain?.off?.make ?? "no maker is "
      + "connected"}`, "unavailable");
  const at = await ports.clock.now();
  if (!at.ok) return marketingToolNo("facts-unreadable", "no clock");
  const job: MarketingPieceJob = { id: marketingKeyedId("piece-job",
    run.client, i.month, i.piece, i.key!), client: run.client,
  month: i.month, piece: i.piece, key: i.key!, state: "running",
  at: at.instant, files: [], cover: null, gate: null, spendMicros: 0,
  sheetMicros: sheet, fixes: [] };
  const w = await ports.store.create(run.client, "piece-job", job);
  if (!w.ok) return marketingToolNo("store-failed", w.message);
  workOf(env).set(job.id, work(env, make, job, record));
  return answer(job, false);
}

async function work(env: MarketingToolEnv, make: NonNullable<
  NonNullable<MarketingToolEnv["opts"]["chain"]>["make"]>,
job: MarketingPieceJob, record: unknown) {
  let next: MarketingPieceJob;
  try {
    const r = await make({ client: job.client, month: job.month, record,
      piece: job.piece });
    next = r.ok ? { ...job, state: "done", files: r.files, cover: r.cover,
      gate: r.gate as never, spendMicros: r.spendMicros,
      sheetMicros: r.sheetMicros }
      : { ...job, state: r.stage === "plan" || r.stage === "spend"
        ? "refused" : "stopped", stage: r.stage.slice(0, 20),
      reason: r.reason.slice(0, 500), fixes: r.fixes.slice(0, 20)
        .map((f) => f.slice(0, 300)), gate: r.gate as never,
      spendMicros: r.spendMicros, sheetMicros: r.sheetMicros };
  } catch {
    next = { ...job, state: "stopped", stage: "render",
      reason: "the maker failed; nothing was kept" };
  }
  const g = await env.ports.store.get(job.client, "piece-job", job.id);
  if (g.ok) await env.ports.store.replace(job.client, "piece-job", next,
    g.version);
}

async function waitFor(env: MarketingToolEnv, i: Input):
  Promise<MarketingToolAnswer> {
  const p = workOf(env).get(i.job!);
  if (p) await p;
  const g = await env.ports.store.get(env.run.client, "piece-job", i.job!);
  if (!g.ok || g.record.piece !== i.piece || g.record.month !== i.month) {
    return marketingToolNo("bad-input", "no such job of this piece");
  }
  return answer(g.record, false);
}

function answer(j: MarketingPieceJob, replayed: boolean):
  MarketingToolAnswer {
  return marketingOk({ output: { asData: true, notice: CHAIN_NOTICE
    + " A piece is deliverable only where `deliverable` is true: its "
    + "gate passed.", job: j.id, piece: j.piece, month: j.month,
  state: j.state, replayed,
  ...(j.state === "done" ? { files: j.files, cover: j.cover,
    gate: j.gate } : {}),
  spend: { aedMicros: j.spendMicros, sheetAedMicros: j.sheetMicros },
  ...(j.reason ? { stage: j.stage, why: j.reason, fixes: j.fixes } : {}),
  deliverable: j.state === "done" } });
}

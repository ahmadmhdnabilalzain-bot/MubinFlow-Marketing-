// The record of a render: the piece it is for, the bound of a task,
// and the media job that stands for it. A render made on the studio
// costs nothing to buy, and its job is still written, with its time.
import {
  marketingIsId, MARKETING_RENDER_LIMITS, MARKETING_RENDER_STALE_MINUTES,
  type MarketingMediaRenderInput, type MarketingRenderMode,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";
import { MARKETING_LOOP_GUARD } from "./loop-guards";
import { marketingKeyedId } from "./common";
import { marketingPieceIdFor, marketingSlotKindIn } from "./piece-id";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";
import {
  marketingRenderMeter, marketingRenderSizing, type MarketingRenderSizing,
} from "./toolhost-render-size";

type Mode = MarketingRenderMode;
// The kind of a piece is read from its slot in the released calendar,
// else from the task's artifact.
const KIND: Record<string, "short-video" | "image"> = {
  "video-deliverable": "short-video", "design-deliverable": "image" };

/** The id of a piece's record, by where its work came from: the one
 * rule of `marketingPieceIdFor`, shared with the orchestrator. */
const pieceIdOf = (env: MarketingToolEnv, ops: MarketingStoreOps,
  key: string) => marketingPieceIdFor(ops, env.run.client, key,
  env.run.task.artifact, env.run.task);

/** The step id of the nth render of a mode. Each render is a step of
 * its own, at attempt one, so 4k's attempts never count it and the
 * attempt number never reaches the third. */
export const marketingRenderStep = (mode: Mode, n: number) =>
  `render-${mode}-${n}`;
const isMode = (stepId: string, mode: Mode) =>
  stepId.startsWith(`render-${mode}-`);

/** What one task may still make, by mode. */
export type MarketingRenderLeft = Record<Mode, number>;

function bound(env: MarketingToolEnv): MarketingRenderLeft {
  return { ...MARKETING_LOOP_GUARD.renders, ...env.opts.renders };
}

/** The same over every task of one piece. */
function pieceBound(env: MarketingToolEnv): MarketingRenderLeft {
  return { ...MARKETING_LOOP_GUARD.pieceRenders, ...env.opts.pieceRenders };
}

// A model is its own kind.
const KIND_OF = { stills: "image", draft: "video", final: "video",
  model: "model", frames: "video" } as const;

/** The job as the meter starts it: queued, before the service is
 * asked. It is made at the right size of its destinations (4i). */
function queued(env: MarketingToolEnv, i: MarketingMediaRenderInput,
  n: number, source: string, at: string, sized: MarketingRenderSizing) {
  const { run } = env;
  const stepId = marketingRenderStep(i.mode, n);
  return { id: marketingKeyedId("render", run.client, i.piece, stepId),
    step: "render" as const, stepId,
    component: i.route, kind: KIND_OF[i.mode], provider: "studio",
    model: `studio-${i.route}`, requestSheet: source,
    asked: sized.profile, rightSize: sized.profile,
    ...(sized.sizing ? { sizing: sized.sizing } : {}),
    task: run.task.id, estimate: 0, createdAt: at };
}

const PENDING = (client: string) => `${client}/request-sheet/pending.json`;

/** Finds the piece's record and declares the render step on it, or
 * makes the record. The plan's own record of the piece is the one
 * that carries its estimate and price: when the plan makes it later,
 * it reads this record first and keeps its render steps. */
async function declare(env: MarketingToolEnv, tx: MarketingStoreOps,
  id: string, step: string, key: string) {
  const { run } = env;
  const decl = { id: step, kind: "render" as const, provider: "studio",
    estimate: 0 };
  const have = await tx.get(run.client, "piece", id);
  if (!have.ok && have.code !== "not-found") return have;
  if (!have.ok) {
    const slot = await marketingSlotKindIn(tx, run.client, key);
    const kind = slot === null ? KIND[run.task.artifact] ?? "image"
      : slot === "video" ? "short-video" as const : "image" as const;
    return tx.create(run.client, "piece", { id, client: run.client,
      period: run.task.period, kind,
      state: "in-production", steps: [decl], jobs: [], estimate: 0,
      price: "0.00", actualCost: 0 });
  }
  const r = have.record;
  if (r.state === "dropped" || r.state === "settled") {
    return marketingRefuse("not-ready", "the piece is closed");
  }
  return tx.replace(run.client, "piece", { ...r,
    steps: [...r.steps, decl] }, have.version);
}

type Counts = { mine: number; piece: number; failed: number;
  next: number };

async function countsOf(tx: MarketingStoreOps, env: MarketingToolEnv,
  id: string, mode: Mode) {
  const { run } = env;
  const jobs = await tx.list(run.client, "media-job",
    (j) => j.piece === id && j.step === "render");
  if (!jobs.ok) return jobs;
  const live = jobs.records.map((r) => r.record)
    .filter((j) => j.state !== "failed");
  const of = (j: { stepId: string }) => isMode(j.stepId, mode);
  const out: Counts = { mine: live.filter((j) => of(j)
    && j.task === run.task.id).length,
  piece: live.filter(of).length,
  failed: jobs.records.filter((j) => j.record.state === "failed"
    && j.record.task === run.task.id).length,
  next: jobs.records.filter((j) => of(j.record)).length + 1 };
  return marketingOk({ counts: out, all: live });
}

function refusedFor(env: MarketingToolEnv, mode: Mode, c: Counts):
  string | null {
  const limit = bound(env)[mode];
  const piece = pieceBound(env)[mode];
  const failed = env.opts.failedRenders
    ?? MARKETING_RENDER_LIMITS.failedPerTask;
  const why = c.failed >= failed ? `${c.failed} renders of this task `
    + "failed; escalate with reason other, do not ask again"
    : c.piece >= piece ? `this piece has had ${c.piece} of ${piece} `
      + `${mode} renders over all its tasks`
      : c.mine >= limit ? `this task has made ${c.mine} of ${limit} `
        + `${mode} renders` : null;
  return why;
}

/** Checks the bounds and writes the queued job, declaring its step on
 * the piece, in one transaction, so that two calls at once cannot
 * both pass. Nothing is stored through Files until this has passed. */
export async function marketingRenderReserve(env: MarketingToolEnv,
  i: MarketingMediaRenderInput, at: string):
  Promise<{ ok: true; job: { id: string; n: number };
    size?: MarketingRenderSizing["profile"];
    left: MarketingRenderLeft } | ReturnType<typeof marketingToolNo>> {
  const { run, ports } = env;
  await marketingRenderSweep(env, i.piece);
  const id = await pieceIdOf(env, ports.store, i.piece);
  let out: { job: { id: string; n: number };
    size?: MarketingRenderSizing["profile"];
    left: MarketingRenderLeft } | null = null;
  const r = await ports.store.transaction(run.client, async (tx) => {
    const c = await countsOf(tx, env, id, i.mode);
    if (!c.ok) return c;
    const why = refusedFor(env, i.mode, c.counts);
    if (why) {
      return marketingRefuse("over-quota", `${why}. Left: ${await text(
        tx, env, id)}. Judge from the frames you hold, then submit your `
        + "deliverable or escalate with reason other; do not ask again.");
    }
    const n = c.counts.next;
    const sized = await marketingRenderSizing(tx, run.client, i);
    const job = queued(env, i, n, PENDING(run.client), at, sized);
    const p = await declare(env, tx, id, job.stepId, i.piece);
    if (!p.ok) return p;
    // the meter counts the attempt and checks the size in this same
    // transaction (4k, 4i): two calls at once still cannot both pass
    const w = await marketingRenderMeter(env).startAttemptIn(tx,
      { client: run.client, piece: id, step: job.stepId,
        job: { ...job, id: job.id, step: "render" } } as never);
    if (!w.ok) return marketingRefuse(w.code as never, w.message);
    out = { job: { id: job.id, n }, size: sized.profile,
      left: await left(tx, env, id) };
    return marketingOk();
  });
  if (r.ok && out) return marketingOk(out as NonNullable<typeof out>);
  if (r.ok) return marketingToolNo("store-failed", "no job was made");
  const reason = REASON[r.code as string];
  return reason ? marketingToolNo(reason, r.message)
    : marketingToolNo("store-failed", r.message);
}

/** How the meter's and the ledger's refusals read as a tool's. */
const REASON: Record<string, "over-quota" | "not-ready" | "over-size"> = {
  "over-quota": "over-quota", "not-ready": "not-ready",
  "third-attempt": "over-quota", "unpaid-calls": "over-quota",
  "past-ceiling": "over-quota", "too-large": "over-size",
  "job-in-flight": "not-ready" };

async function text(tx: MarketingStoreOps, env: MarketingToolEnv,
  id: string): Promise<string> {
  const l = await left(tx, env, id);
  return `${l.stills} stills, ${l.draft} drafts, ${l.final} finals, `
    + `${l.model} models`;
}

/** What is left of the bound after the jobs written so far. */
async function left(tx: MarketingStoreOps, env: MarketingToolEnv,
  piece: string): Promise<MarketingRenderLeft> {
  const jobs = await tx.list(env.run.client, "media-job",
    (j) => j.piece === piece && j.step === "render"
    && j.state !== "failed");
  const rows = jobs.ok ? jobs.records.map((r) => r.record) : [];
  const b = bound(env);
  const n = (m: Mode) => Math.max(0, Math.min(b[m]
    - rows.filter((j) => isMode(j.stepId, m)
      && j.task === env.run.task.id).length,
  pieceBound(env)[m]
    - rows.filter((j) => isMode(j.stepId, m)).length));
  return { stills: n("stills"), draft: n("draft"), final: n("final"),
    model: n("model"), frames: n("frames") };
}

/** Points the job at the stored source. */
export async function marketingRenderAttach(env: MarketingToolEnv,
  job: { id: string }, ref: string) {
  const { run, ports } = env;
  return ports.store.transaction(run.client, async (tx) => {
    const got = await tx.get(run.client, "media-job", job.id);
    if (!got.ok) return got;
    return tx.replace(run.client, "media-job",
      { ...got.record, requestSheet: ref }, got.version);
  });
}

/** Removes a stored source that no job uses any longer. */
export async function marketingRenderDrop(env: MarketingToolEnv,
  job: { id: string }, ref: string) {
  const { run, ports } = env;
  const used = await ports.store.list(run.client, "media-job",
    (j) => j.requestSheet === ref && j.id !== job.id);
  if (used.ok && used.records.length === 0) {
    await ports.files.remove(run.client, ref);
  }
}

/** Writes the end state of a job that is still queued: succeeded with
 * its result, or refused or failed. A job that was cleared as stale in
 * the meantime is not written back: the late finish is refused. */
export async function marketingRenderFinish(env: MarketingToolEnv,
  job: { id: string }, state: "succeeded" | "refused" | "failed",
  result?: string) {
  const { run, ports } = env;
  return ports.store.transaction(run.client, async (tx) => {
    const got = await tx.get(run.client, "media-job", job.id);
    if (!got.ok) return got;
    if (got.record.state !== "queued") {
      return marketingRefuse("not-ready", "the render was cleared as "
        + "stale before it finished; render again");
    }
    const next = { ...got.record, state, ...(state === "succeeded"
      ? { actualCost: 0 } : {}), ...(result === undefined ? {}
      : { result }) };
    return tx.replace(run.client, "media-job", next, got.version);
  });
}

/** The jobs of a piece that rendered a final, latest first. */
export async function marketingFinalsOf(env: MarketingToolEnv,
  piece: string, ops: MarketingStoreOps = env.ports.store) {
  const { run } = env;
  const id = await pieceIdOf(env, ops, piece);
  const all = await ops.list(run.client, "media-job", (j) =>
    j.piece === id && isMode(j.stepId, "final"));
  if (!all.ok) return all;
  const flying = all.records.some((r) => r.record.state === "queued"
    || r.record.state === "running");
  const l = { ok: true as const, records: all.records.filter((r) =>
    r.record.state === "succeeded") };
  const nth = (x: { stepId: string }) => Number(x.stepId.split("-")[2]);
  const jobs = l.records.map((r) => r.record)
    .sort((a, b) => nth(b) - nth(a));
  return marketingOk({ jobs, flying });
}

/** Calls a render job that has stayed queued past the stale time
 * failed, so that a crash between the reservation and the answer does
 * not hold the piece (a queued job blocks settlement and paid attempts)
 * for ever. It runs before each render and each deliverable submit of
 * the piece. A failed job costs nothing and does not count. */
export async function marketingRenderSweep(env: MarketingToolEnv,
  piece: string): Promise<number> {
  const { run, ports } = env;
  const now = await ports.clock.now();
  if (!now.ok) return 0;
  const cut = Date.parse(now.instant)
    - MARKETING_RENDER_STALE_MINUTES * 60_000;
  // unread: noted where it is read, and nothing is swept this time
  const id = await pieceIdOf(env, ports.store, piece).catch(() => null);
  if (id === null) return 0;
  const l = await ports.store.list(run.client, "media-job", (j) =>
    j.piece === id && j.step === "render" && j.state === "queued"
    && Date.parse(j.createdAt) < cut);
  if (!l.ok) return 0;
  let n = 0;
  for (const r of l.records) {
    const w = await ports.store.replace(run.client, "media-job",
      { ...r.record, state: "failed" }, r.version);
    if (w.ok) n += 1;
  }
  return n;
}

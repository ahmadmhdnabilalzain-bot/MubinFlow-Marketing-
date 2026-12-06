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
import { marketingKeyedId } from "./common";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

type Mode = MarketingRenderMode;
// The kind of a piece is read from the task's artifact. When unit W1
// exports the function that gives a slot's kind, use it here instead.
const KIND: Record<string, "short-video" | "image"> = {
  "video-deliverable": "short-video", "design-deliverable": "image" };

/** The id of a piece's record: a key that is a lower-case UUID is used
 * as it is; any other key gives `marketingKeyedId("piece", client,
 * key)`. This is the rule of `marketingPieceIdOf` in unit W1, so the
 * two meet when both are merged; use that function here once it is. */
export const marketingPieceId = (client: string, key: string) =>
  marketingIsId(key) ? key : marketingKeyedId("piece", client, key);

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
  return env.opts.renders ?? MARKETING_RENDER_LIMITS.perTask;
}

const FORMAT = { stills: "png", draft: "mp4", final: "mp4" } as const;

/** The job as first written: queued, before the service is asked. */
function queued(env: MarketingToolEnv, i: MarketingMediaRenderInput,
  n: number, source: string, at: string) {
  const { run } = env;
  const profile = { format: FORMAT[i.mode] };
  const stepId = marketingRenderStep(i.mode, n);
  return { id: marketingKeyedId("render", run.client, i.piece, stepId),
  client: run.client, piece: marketingPieceId(run.client, i.piece),
  step: "render" as const, stepId,
  component: i.route, kind: i.mode === "stills" ? "image" as const
    : "video" as const, provider: "studio", model: `studio-${i.route}`,
  requestSheet: source, asked: profile, rightSize: profile, attempt: 1,
  task: run.task.id, estimate: 0, state: "queued" as const,
  createdAt: at };
}

async function ensurePiece(env: MarketingToolEnv, tx: MarketingStoreOps,
  id: string) {
  const { run } = env;
  const have = await tx.get(run.client, "piece", id);
  if (have.ok) return have.record.state === "dropped"
    || have.record.state === "settled" ? marketingRefuse("not-ready",
      "the piece is closed") : marketingOk();
  if (have.code !== "not-found") return have;
  return tx.create(run.client, "piece", { id, client: run.client,
    period: run.task.period, kind: KIND[run.task.artifact] ?? "image",
    state: "in-production", steps: [], jobs: [], estimate: 0,
    price: "0.00", actualCost: 0 });
}

/** Checks the task's bound and writes the queued job, in one
 * transaction, so that two calls at once cannot both pass. */
export async function marketingRenderReserve(env: MarketingToolEnv,
  i: MarketingMediaRenderInput, source: string, at: string):
  Promise<{ ok: true; job: { id: string; n: number };
    left: MarketingRenderLeft } | ReturnType<typeof marketingToolNo>> {
  const { run, ports } = env;
  await marketingRenderSweep(env, i.piece);
  const id = marketingPieceId(run.client, i.piece);
  let out: { job: { id: string; n: number };
    left: MarketingRenderLeft } | null = null;
  const r = await ports.store.transaction(run.client, async (tx) => {
    const p = await ensurePiece(env, tx, id);
    if (!p.ok) return p;
    const jobs = await tx.list(run.client, "media-job",
      (j) => j.piece === id && isMode(j.stepId, i.mode));
    if (!jobs.ok) return jobs;
    const mine = jobs.records.filter((j) => j.record.task === run.task.id
      && j.record.state !== "failed");
    const limit = bound(env)[i.mode];
    if (mine.length >= limit) {
      return marketingRefuse("over-quota", over(i.mode, limit, mine.length,
        await left(tx, env, id)));
    }
    const job = queued(env, i, jobs.records.length + 1, source, at);
    const w = await tx.create(run.client, "media-job", job);
    if (!w.ok) return w;
    out = { job: { id: job.id, n: jobs.records.length + 1 },
      left: await left(tx, env, id) };
    return marketingOk();
  });
  if (r.ok && out) return marketingOk(out as NonNullable<typeof out>);
  if (r.ok) return marketingToolNo("store-failed", "no job was made");
  return r.code === "over-quota" ? marketingToolNo("over-quota", r.message)
    : r.code === "not-ready" ? marketingToolNo("not-ready", r.message)
      : marketingToolNo("store-failed", r.message);
}

/** What is left of the bound after the jobs written so far. */
async function left(tx: MarketingStoreOps, env: MarketingToolEnv,
  piece: string): Promise<MarketingRenderLeft> {
  const jobs = await tx.list(env.run.client, "media-job",
    (j) => j.piece === piece && j.task === env.run.task.id);
  const used = (m: Mode) => jobs.ok ? jobs.records.filter((j) =>
    isMode(j.record.stepId, m) && j.record.state !== "failed").length : 0;
  const b = bound(env);
  const n = (m: Mode) => Math.max(0, b[m] - used(m));
  return { stills: n("stills"), draft: n("draft"), final: n("final") };
}

function over(mode: Mode, limit: number, used: number,
  l: MarketingRenderLeft): string {
  return `this task has made ${used} of ${limit} ${mode} renders. Left: `
    + `${l.stills} stills, ${l.draft} drafts, ${l.final} finals. Judge `
    + "from the frames you hold, then submit your deliverable or escalate "
    + "with reason other; do not ask again.";
}

/** Writes the end state of a job: succeeded with its result, or
 * refused or failed with none. Costs nothing in every case. */
export async function marketingRenderFinish(env: MarketingToolEnv,
  job: { id: string }, state: "succeeded" | "refused" | "failed",
  result?: string) {
  const { run, ports } = env;
  return ports.store.transaction(run.client, async (tx) => {
    const got = await tx.get(run.client, "media-job", job.id);
    if (!got.ok) return got;
    const next = { ...got.record, state, ...(state === "succeeded"
      ? { actualCost: 0, result } : {}) };
    return tx.replace(run.client, "media-job", next, got.version);
  });
}

/** The jobs of a piece that rendered a final, latest first. */
export async function marketingFinalsOf(env: MarketingToolEnv,
  piece: string) {
  const { run, ports } = env;
  const id = marketingPieceId(run.client, piece);
  const l = await ports.store.list(run.client, "media-job", (j) =>
    j.piece === id && isMode(j.stepId, "final")
    && j.state === "succeeded");
  if (!l.ok) return l;
  const nth = (x: { stepId: string }) => Number(x.stepId.split("-")[2]);
  const jobs = l.records.map((r) => r.record)
    .sort((a, b) => nth(b) - nth(a));
  return marketingOk({ jobs });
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
  const id = marketingPieceId(run.client, piece);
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

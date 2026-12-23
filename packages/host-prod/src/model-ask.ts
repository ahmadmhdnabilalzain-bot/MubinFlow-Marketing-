// The host's model door (LEDGER 4sk, 4kg, 4us): one call by a seat
// through the knowledge door and the usage gateway, on the session (no
// Anthropic API key before launch). Made once here so the search order
// and the ads order's creative maker share it, each under a job of its
// own with its own cap.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { MeteredConfig } from "@payroll/marketing-queue";
import { batchedAsk, type Gate, type Question } from "./batch-ask";
import type { Ask } from "./search-doors";

// what a door's seat makes, by the service it files under (4zn)
const ACTIONS: Record<string, string[]> = {
  "seo-geo": ["keyword-research", "article-answer"], ads: ["ad-copy"] };

type Env = Record<string, string | undefined>;
export const REPO = path.resolve(import.meta.dirname, "../../..");

/** The job a door is metered under, the variable that sets its cap
 * in USD, and the service its generations are filed under. */
export type AskOpts = { job?: string; capEnv?: string;
  service: string;
  /** The metered model: an ask that names what it is for (`batch`)
   * goes through its batch door. Unset, every call is live. */
  metered?: MeteredConfig };
/** A reader judges and names no service of its own (a read). */
export type ReadOpts = Omit<AskOpts, "service">;

type Usage = { withUsage: Function;
  jobDir: (r: string, j: string) => string | null;
  writeCap: (d: string, c: number) => void;
  readCap: (d: string) => number | null };
type Claude = { claudeAsk: (a: Question) => Promise<{ text: string;
  costUsd: number | null; model: string; callId?: string }>;
servedAs: Gate["served"] };
const load = <T>(file: string) => import(pathToFileURL(path.join(REPO,
  file)).href) as Promise<T>;

/** The metered job a door runs under: a folder of its own under the
 * jobs root with a cap in USD, refused past it; null where the jobs
 * root or the command line door is not there. */
async function metered(env: Env, o: ReadOpts) {
  const root = env.MF_JOBS_ROOT;
  if (!root || !fs.existsSync(path.join(REPO, "tools/lib/claude-ask.mjs"))) {
    return null;
  }
  const u = await load<Usage>("tools/lib/usage.mjs");
  const c = await load<Claude>("tools/lib/claude-ask.mjs");
  const job = o.job ?? env.MARKETING_SEARCH_JOB ?? "INT-search-orders";
  const dir = path.join(root, "internal", job);
  if (u.readCap(dir) === null) {
    u.writeCap(dir, Number(env[o.capEnv ?? "MARKETING_SEARCH_CAP_USD"]
      ?? "1"));
  }
  return { u, c, root, job };
}

/** What the batched ask uses of the usage gateway. */
async function gateOf(c: Claude): Promise<Gate> {
  const u = await load<{ gatedCommand: Gate["command"];
    usageContext: () => { step?: string } }>("tools/lib/usage.mjs");
  const door = await load<{ withKnowledge: Gate["system"];
    withPassages: Gate["task"] }>("tools/lib/model-door.mjs");
  const cost = await load<{ estimateSeatUsd: (alias: string, s: string,
    t: string, pictures: number) => number }>("tools/lib/seat-cost.mjs");
  const cache = await load<{ claudeUnits: Gate["units"] }>(
    "tools/lib/prompt-cache.mjs");
  const claude = c as unknown as { aliasOf: (m: string) => string };
  return { step: () => u.usageContext().step, command: u.gatedCommand,
    system: door.withKnowledge, task: door.withPassages,
    estimate: (m, s, t) => cost.estimateSeatUsd(claude.aliasOf(m), s, t, 0),
    units: cache.claudeUnits, served: c.servedAs };
}

/** One model call by a seat through the knowledge door and the usage
 * gateway (LEDGER 4sk, 4kg): a job of its own under the jobs root with
 * a cap in USD, refused past it. Model: Sonnet 5.6. */
export async function askOf(env: Env, o: AskOpts):
Promise<Ask | null> {
  const m = await metered(env, o);
  if (!m) return null;
  const { u, c, root, job } = m;
  const g = await load<{ generateWith: (j: unknown,
    a: (c: Record<string, unknown>) => Promise<unknown>,
    extra: { config: unknown }) =>
    Promise<{ held: boolean; content: string }> }>(
    "tools/lib/gen-loop-ports.mjs");
  // a seat's text is a generation (LEDGER 4ty): the five-step loop; held
  // (4ts) it stops at the draft and throws, so nothing is final
  const loop = await load<{ activeConfig: () => unknown }>(
    "tools/lib/gen-loop-session.mjs");
  const gate = o.metered ? await gateOf(c) : null;
  return async ({ role, system, task, batch }) => {
    const ask = (q: Question) => {
      const live = () => c.claudeAsk(q);
      return batch && gate
        ? batchedAsk(o.metered!, gate, batch, q, live) : live();
    };
    const r = await g.generateWith({ id: `${job}:${role}`, kind: "text",
      service: o.service, actions: ACTIONS[o.service] ?? ["ad-copy"],
      task: `${system}\n\n${task}` }, (q) =>
      u.withUsage({ job, step: `${role}-${q.step}`, role, root,
        service: o.service }, () =>
        ask({ ...q, model: q.model as string,
          system: q.system as string, task: q.task as string })),
    { config: loop.activeConfig() });
    if (r.held) throw new Error("review held (4ts): the draft is not final");
    return r.content;
  };
}

/** A reader's one metered call, no generation loop: it judges, it
 * writes nothing the client sees (a yes-or-no reading). */
export async function readerOf(env: Env, o: ReadOpts = {}):
Promise<Ask | null> {
  const m = await metered(env, o);
  if (!m) return null;
  const { u, c, root, job } = m;
  return async ({ role, system, task }) => (await u.withUsage({
    job, step: role, role, root }, () => c.claudeAsk({
    model: "claude-sonnet-5-6", system, task }))).text;
}

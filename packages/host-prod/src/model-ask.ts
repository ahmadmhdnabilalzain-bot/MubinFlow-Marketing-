// The host's model door (LEDGER 4sk, 4kg, 4us): one call by a seat
// through the knowledge door and the usage gateway, on the session (no
// Anthropic API key before launch). Made once here so the search order
// and the ads order's creative maker share it, each under a job of its
// own with its own cap.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Ask } from "./search-doors";

// what a door's seat makes, by the service it files under (4zn)
const ACTIONS: Record<string, string[]> = {
  "seo-geo": ["keyword-research", "article-answer"], ads: ["ad-copy"] };

type Env = Record<string, string | undefined>;
export const REPO = path.resolve(import.meta.dirname, "../../..");

/** The job a door is metered under, the variable that sets its cap
 * in USD, and the service its generations are filed under. */
export type AskOpts = { job?: string; capEnv?: string; cap?: string;
  service: string };
/** A reader judges and names no service of its own (a read). */
export type ReadOpts = Omit<AskOpts, "service">;

type Usage = { withUsage: Function;
  jobDir: (r: string, j: string) => string | null;
  writeCap: (d: string, c: number) => void;
  readCap: (d: string) => number | null };
type Claude = { claudeAsk: (a: { model: string; system: string;
  task: string }) => Promise<{ text: string }> };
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
      ?? o.cap ?? "1"));
  }
  return { u, c, root, job };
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
    a: (c: Record<string, unknown>) => Promise<unknown>) =>
    Promise<{ held: boolean; content: string }> }>(
    "tools/lib/gen-loop-ports.mjs");
  // a seat's text is a generation (LEDGER 4ty): the five-step loop; held
  // (4ts) it stops at the draft and throws, so nothing is final
  return async ({ role, system, task }) => {
    const r = await g.generateWith({ id: `${job}:${role}`, kind: "text",
      service: o.service, actions: ACTIONS[o.service] ?? ["ad-copy"],
      task: `${system}\n\n${task}` }, (q) =>
      u.withUsage({ job, step: `${role}-${q.step}`, role, root,
        service: o.service }, () =>
        c.claudeAsk({ ...q, model: q.model as string,
          system: q.system as string, task: q.task as string })));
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

type Seen = { step?: string };
type Bar = { withOrderFile: <T>(file: string, fn: () => T) => T };

/** The delivery's reviewer (5co): one metered call that sees pictures,
 * under the order's file and a job of its own with a cap in USD. */
export async function reviewerOf(env: Env) {
  const m = await metered(env, { job: "INT-cheap-look",
    capEnv: "MARKETING_LOOK_CAP_USD", cap: "10" });
  if (!m) return null;
  const { u, c, root, job } = m;
  const bar = await load<Bar>("tools/lib/sector-bar-door.mjs");
  return (order: string) => (r: object) => bar.withOrderFile(order, () =>
    u.withUsage({ job, step: (r as Seen).step ?? "review",
      role: "creative-director", service: "website", root }, () =>
      c.claudeAsk(r as Parameters<Claude["claudeAsk"]>[0])));
}

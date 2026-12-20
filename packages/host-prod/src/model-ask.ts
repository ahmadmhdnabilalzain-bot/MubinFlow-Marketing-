// The host's model door (LEDGER 4sk, 4kg, 4us): one call by a seat
// through the knowledge door and the usage gateway, on the session (no
// Anthropic API key before launch). Made once here so the search order
// and the ads order's creative maker share it, each under a job of its
// own with its own cap.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Ask } from "./search-doors";

type Env = Record<string, string | undefined>;
export const REPO = path.resolve(import.meta.dirname, "../../..");

/** The job a door is metered under, the variable that sets its cap
 * in USD, and the service its generations are filed under. */
export type AskOpts = { job?: string; capEnv?: string; service?: string };

/** One model call by a seat through the knowledge door and the usage
 * gateway (LEDGER 4sk, 4kg): a job of its own under the jobs root with
 * a cap in USD, refused past it. Model: Sonnet 5.5. */
export async function askOf(env: Env, o: AskOpts = {}):
Promise<Ask | null> {
  const root = env.MF_JOBS_ROOT;
  if (!root || !fs.existsSync(path.join(REPO, "tools/lib/claude-ask.mjs"))) {
    return null;
  }
  const u = await import(pathToFileURL(path.join(REPO,
    "tools/lib/usage.mjs")).href) as { withUsage: Function;
    jobDir: (r: string, j: string) => string | null;
    writeCap: (d: string, c: number) => void; readCap:
    (d: string) => number | null };
  const c = await import(pathToFileURL(path.join(REPO,
    "tools/lib/claude-ask.mjs")).href) as { claudeAsk: (a: {
    model: string; system: string; task: string }) =>
    Promise<{ text: string }> };
  const job = o.job ?? env.MARKETING_SEARCH_JOB ?? "INT-search-orders";
  const dir = path.join(root, "internal", job);
  if (u.readCap(dir) === null) {
    u.writeCap(dir, Number(env[o.capEnv ?? "MARKETING_SEARCH_CAP_USD"]
      ?? "1"));
  }
  const g = await import(pathToFileURL(path.join(REPO,
    "tools/lib/gen-loop-ports.mjs")).href) as { generateWith: (j: unknown,
    a: (c: Record<string, unknown>) => Promise<unknown>) =>
    Promise<{ held: boolean; content: string }> };
  // a seat's text is a generation (LEDGER 4ty): the five-step loop; held
  // (4ts) it stops at the draft and throws, so nothing is final
  return async ({ role, system, task }) => {
    const r = await g.generateWith({ id: `${job}:${role}`, kind: "text",
      service: o.service ?? "seo-geo", task: `${system}\n\n${task}` }, (q) =>
      u.withUsage({ job, step: `${role}-${q.step}`, role, root }, () =>
        c.claudeAsk({ ...q, model: q.model as string,
          system: q.system as string, task: q.task as string })));
    if (r.held) throw new Error("review held (4ts): the draft is not final");
    return r.content;
  };
}

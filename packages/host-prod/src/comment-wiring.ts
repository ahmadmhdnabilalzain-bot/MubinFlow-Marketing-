// The reader of the client's comments where no social order runs: a
// website's change requests are read by the website order's own job
// (LEDGER 4zh). Each reading is metered under the host's jobs folder.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { JobPorts } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { profileRecords } from "./client-profile";
import { pgRecords } from "./kv";
import { briefOfBook } from "./social-ports";

type Env = Record<string, string | undefined>;

export async function commentsOf(h: ProdHost, env: Env):
Promise<JobPorts["comments"]> {
  const jobsRoot = env.MF_JOBS_ROOT;
  const file = path.resolve(import.meta.dirname,
    "../../../tools/lib/social-comment-ports.mjs");
  if (!jobsRoot || !fs.existsSync(file)) return undefined;
  const at = (f: string) => import(pathToFileURL(path.join(
    path.dirname(file), f)).href);
  const w = await at("social-comment-ports.mjs") as {
    commentPorts(o: object): { comments: JobPorts["comments"] } };
  const { claudeAsk } = await at("claude-ask.mjs") as { claudeAsk: object };
  return w.commentPorts({ records: pgRecords(h.db, h.time.iso),
    profile: profileRecords(h),
    ask: claudeAsk, briefOf: briefOfBook(h), base: jobsRoot, jobsRoot,
    jobOf: (order: string) => `INT-comments-${order.toLowerCase()
      .replace(/[^a-z0-9]+/g, "-") || "site"}` }).comments;
}

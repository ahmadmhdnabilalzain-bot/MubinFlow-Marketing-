// The watch's two seats as the server calls them (LEDGER 4sk, 4ty), in
// the client's own intake job: the watcher judges, so it is one read
// with no loop; the line it rewrites is a make step with its loop.
import path from "node:path";
import { pathToFileURL } from "node:url";
import { marketingModelNow } from "@payroll/contract/ruling";
import { marketingIntakeJob } from "@payroll/marketing/marketing";

export type WatchCall = { kind: "read" | "write"; client: string;
  service: string; role: string; step: string; system: string;
  task: string };
export type WatchSeats = (c: WatchCall) => Promise<string>;

type Usage = { withUsage: <T>(c: object, f: () => T) => T;
  jobDir: (r: string, j: string) => string;
  readCap: (d: string) => number | null;
  writeCap: (d: string, c: number) => void };
type Ask = (a: object) => Promise<{ text: string }>;
type Loop = (j: object, a: (q: { step: string; model: string;
  system: string; task: string }) => Promise<unknown>,
  p: object) => Promise<{ held: boolean; content: string }>;

export function meteredWatch(root: string, jobs: string): WatchSeats {
  const load = <T>(f: string) => import(pathToFileURL(
    path.resolve(root, "tools/lib", f)).href) as Promise<T>;
  return async (c) => {
    const u = await load<Usage>("usage.mjs");
    const { claudeAsk } = await load<{ claudeAsk: Ask }>("claude-ask.mjs");
    const { modelOfAgent } = await load<{
      modelOfAgent: (r: string) => string }>("seat-model.mjs");
    const job = marketingIntakeJob(c.client);
    const dir = u.jobDir(jobs, job);
    if (u.readCap(dir) === null) u.writeCap(dir, 1);
    const under = (step: string) => ({ job, step, role: c.role,
      root: jobs, services: [c.service], preBrief: true });
    if (c.kind === "read") {
      // a judge's read is booked as a review
      return (await u.withUsage({ ...under(c.step), stepKind: "review" },
        () => claudeAsk({ channel: "intake-watch", system: c.system,
          task: c.task,
          model: marketingModelNow(modelOfAgent(c.role)) }))).text;
    }
    const { generateWith } =
      await load<{ generateWith: Loop }>("gen-loop-ports.mjs");
    const r = await generateWith({ id: `${job}:${c.step}`, kind: "text",
      service: c.service, actions: ["client-message"],
      task: `${c.system}\n\n${c.task}` }, (q) => u.withUsage(
      under(`${c.step}-${q.step}`), () => claudeAsk({ ...q,
        model: marketingModelNow(q.model) })),
    { folder: { job, root: jobs } });
    if (r.held) throw new Error("review held (4ts): the line is not final");
    return r.content;
  };
}

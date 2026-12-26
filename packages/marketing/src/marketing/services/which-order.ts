// A run with no order whose document is on file under several asks which
// one is meant, in one row of that task. The answer names it, and the
// task's next run works for that order. An answer that names no open
// order of those is asked again, saying why.
import { marketingLastJobEvent } from "./job";
import { marketingOrdersAsked } from "./doc-pick";
import { marketingHeldAlarm } from "./talks-held";
import { marketingRunAt } from "./toolhost-moves";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Ref = { artifact: string; version?: number | undefined };
type Meant = { env: MarketingToolEnv } | { refused: MarketingToolAnswer };

const no = (why: string): Meant =>
  ({ refused: marketingToolNo("no-such-document", why) });

/** The document a call names: by `ref`, or by what `artifact_read` asks. */
const named = (tool: string, input: unknown): Ref | undefined => {
  const d = input as { ref?: Ref; artifact?: string; version?: number };
  if (d.ref?.artifact) return d.ref;
  return tool === "artifact_read" && d.artifact
    ? { artifact: d.artifact, version: d.version } : undefined;
};

async function openOf(env: MarketingToolEnv, orders: string[]) {
  const open: string[] = [];
  for (const job of orders) {
    const l = await marketingLastJobEvent(env.ports.store, env.run.client,
      job);
    if (l.ok && l.last?.kind !== "closed") open.push(job);
  }
  return open;
}

/** The order answered for this task and document, or the question. */
async function meant(env: MarketingToolEnv, artifact: string,
  orders: string[]): Promise<{ job: string } | { asked: string }> {
  const { ports, run } = env;
  const open = await openOf(env, orders);
  let why = "";
  for (let n = 1; ; n++) {
    const subject = `which-order ${run.task.id} ${artifact} ${n}`;
    const got = await ports.store.get(run.client, "alarm",
      `talk-held/${subject}`);
    if (!got.ok) {
      const words = `${why}${artifact} is on file under ${orders.join(", ")
      }: answer with the one order meant (open: ${open.join(", ")
        || "none"})`;
      const now = await ports.clock.now();
      if (got.code !== "not-found" || !now.ok || !await marketingHeldAlarm(
        ports.store, run.client, subject, "a run with no order", words,
        now.instant, "run")) return { asked: "the question was not kept" };
      return { asked: `${words}; end your run` };
    }
    const said = got.record.answer?.words;
    if (said === undefined) {
      return { asked: `${got.record.figures}; end your run` };
    }
    const jobs = [...new Set(said.match(/C-\d{4}-J\d{3}/g))];
    if (jobs.length === 1 && open.includes(jobs[0]!)) {
      return { job: jobs[0]! };
    }
    why = jobs.length === 1 ? `${jobs[0]} is not open for it. `
      : "The answer did not name one order. ";
  }
}

/** The call's env, with the order it is for where a person had to say. */
export async function marketingOrderMeant(env: MarketingToolEnv,
  tool: string, input: unknown): Promise<Meant> {
  const { run } = env;
  const ref = named(tool, input);
  const client = (input as { client?: string }).client;
  if (!ref || run.task.jobNumber !== undefined || client !== run.client) {
    return { env };
  }
  const l = await env.ports.store.list(run.client, "document", (d) =>
    d.envelope.artifact === ref.artifact
    && (ref.version === undefined || d.envelope.version === ref.version));
  if (!l.ok) return no(l.message);
  const orders = marketingOrdersAsked(l.records,
    { ...marketingRunAt(run), period: run.task.period });
  if (orders.length === 0) return { env };
  const got = await meant(env, ref.artifact, orders);
  if ("asked" in got) return no(got.asked);
  // written on the task: every later reader of it has its order too
  const held = await env.ports.store.get(run.client, "task", run.task.id);
  const jobNumber = got.job as NonNullable<typeof run.task.jobNumber>;
  if (!held.ok || !(await env.ports.store.replace(run.client, "task",
    { ...held.record, jobNumber }, held.version)).ok) {
    return no("the answered order was not kept on the task");
  }
  return { env: { ...env,
    run: { ...run, task: { ...run.task, jobNumber } } } };
}

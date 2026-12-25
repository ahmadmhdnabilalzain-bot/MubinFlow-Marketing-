// The host's page writers. While the review is held (4ts) nothing is
// asked of any model: there is no page, so the step tells the team.
import path from "node:path";
import { pathToFileURL } from "node:url";
import { askOf, readerOf, REPO } from "./model-ask";
import type { ReadBack } from "./read-back-order";
import type { Seat } from "./read-back-website";

type Env = Record<string, string | undefined>;
type Config = { loopConfig: () => { reviewHold?: { held?: boolean } } };
/** Each client's asking is metered and capped on its own. */
export const readBackJob = (client: string) => ({
  job: `INT-read-back-${client}`, capEnv: "MARKETING_READBACK_CAP_USD" });

const WRITE = "Restate this client's order on one short page, in plain "
  + "words, in English and Modern Standard Arabic. Use only what is "
  + 'given. Answer with JSON only: {"en":"","ar":""}';
const CHECK = "Check the page against the order it restates. Answer OK "
  + "when nothing is added, missing or wrong, else say what is.";

type Door = { servicesOf: (raw: unknown) => string[] };
/** The service the paid order is for, as the pool names it: it books the
 * cost and picks what the reader is shown, so it is never guessed. An
 * order with none, or one the pool does not know, is refused. */
async function serviceOf(facts: unknown): Promise<string> {
  const d = await import(pathToFileURL(path.join(REPO,
    "tools/lib/model-door.mjs")).href) as Door;
  const order = (facts as { order?: { service?: string } } | null)?.order;
  return d.servicesOf(order?.service)[0]!;
}

const json = (t: string) => {
  const m = /\{[\s\S]*\}/.exec(t);
  return m ? JSON.parse(m[0]) as { en?: unknown; ar?: unknown } : {};
};

export async function hostReadBack(env: Env): Promise<ReadBack> {
  const c = await import(pathToFileURL(path.join(REPO,
    "tools/lib/gen-loop-config.mjs")).href) as Config;
  // a config with no switch is held
  const held = () => c.loopConfig().reviewHold?.held !== false;
  const dir = env["MARKETING_ORDERS_DIR"];
  const seatOf = (client: string): Seat => async (a) => {
    // order files are website orders
    const read = await readerOf(env, { ...readBackJob(client),
      service: "website" });
    if (!read) throw new Error("no read-back seat: MF_JOBS_ROOT");
    return { text: await read({ role: a.seat, system: a.system,
      task: a.task }) };
  };
  return { ...(dir ? { orders: { dir,
    seat: (c) => held() ? null : seatOf(c) } } : {}),
  page: async (o) => {
    if (held()) return null;
    const job = { ...readBackJob(o.client),
      service: await serviceOf(o.facts) };
    const write = await askOf(env, job);
    const check = await readerOf(env, job);
    if (!write || !check) return null;
    const task = JSON.stringify({ order: o.facts,
      corrections: o.corrections });
    const page = json(await write({ role: "client-onboarding",
      system: WRITE, task }));
    if (typeof page.en !== "string" || typeof page.ar !== "string") {
      return { refused: "the writer gave no page" };
    }
    const verdict = await check({ role: "account-manager", system: CHECK,
      task: `${task}\n\n${page.en}\n\n${page.ar}` });
    return verdict.trim() === "OK" ? { en: page.en, ar: page.ar }
      : { refused: verdict.trim() };
  } };
}

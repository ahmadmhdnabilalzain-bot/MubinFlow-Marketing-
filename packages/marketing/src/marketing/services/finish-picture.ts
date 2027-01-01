// What `film_finish` reads for a picture export: the ratios the
// signed production plan designed the piece for, and the brand
// colours of the signed design specification. The agent names
// neither; a plan or design that says nothing is a refusal.
import { marketingMine, marketingThisPeriod } from "./piece-work";
import { MARKETING_FINISH_PASS } from "@payroll/contract";
import type { FinishJob } from "./finish-types";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";
import { marketingKeptAll } from "./talks-read";

type Record_ = (store: MarketingToolEnv["ports"]["store"],
  input: unknown) => Promise<{ ok: boolean; message?: string }>;

type Doc = { envelope: { version: number }; body: unknown };

async function latest(env: MarketingToolEnv, artifact: string,
  piece: string): Promise<Doc | "unread" | undefined> {
  const l = await marketingKeptAll(env.ports.store, env.run.client,
    "document", (d) => d.envelope.artifact === artifact && d.key === piece);
  if (l.is === "unread") return "unread";
  return (await marketingMine(env.ports.store, env.run.client, piece,
    marketingThisPeriod(l.records.map((r) => r.record), env.run.task.period),
    env.run.task)).map((d) => d as unknown as Doc)
    .sort((a, b) => b.envelope.version - a.envelope.version)[0];
}

type Plan = { piece?: { ratios?: string[] } };
type Design = { designSpecification?: { colour?: { swatches?:
  { token: string; hex: string }[] } } };

/** The ratios and brand colours of a picture's signed documents, or
 * the refusal. */
export async function marketingPictureAsk(env: MarketingToolEnv,
  piece: string) {
  const unread = () => marketingToolNo("store-failed", "the signed "
    + "documents of this picture could not be read: try again");
  const plan = await latest(env, "production-plan", piece);
  if (plan === "unread") return unread();
  const ratios = (plan?.body as Plan | undefined)?.piece?.ratios;
  if (!ratios?.length) return marketingToolNo("not-ready", "the signed "
    + "production plan names no ratio the picture is designed for");
  const design = await latest(env, "design-deliverable", piece);
  if (design === "unread") return unread();
  const sw = (design?.body as Design | undefined)?.designSpecification
    ?.colour?.swatches ?? [];
  return { designedRatios: ratios, brandColours: sw.map((s) => ({
    name: s.token, hex: s.hex })) };
}

/** Each file of the export as an act of its own, in order: the
 * record says which placement it is for. */
export async function marketingKeepPictures(env: MarketingToolEnv,
  j: FinishJob, id: string, first: number, record: Record_,
  of: { docVersion?: number; work: string }) {
  const pass = MARKETING_FINISH_PASS["export-picture"];
  const files = j.out?.pictures ?? [];
  const rows = j.state === "done" && files.length > 0 ? files
    : [undefined];
  let last: Awaited<ReturnType<Record_>> | undefined;
  for (const [k, f] of rows.entries()) {
    last = await record(env.ports.store, { client: env.run.client,
      piece: id, pass, n: first + k, act: "export-picture",
      engine: j.engine, device: j.out?.device ?? "none",
      machineMs: k === 0 ? j.out?.machineMs ?? 0 : 0,
      ...(f ? { file: f.ref, profile: f.profile } : {}), ...of,
      outcome: f ? "done" : j.state === "failed"
        || j.state === "not-connected" ? "failed" : "refused",
      ...(f ? {} : { reason: (j.message ?? "no file") }),
      at: j.at });
    if (!last.ok) return last;
  }
  return last!;
}

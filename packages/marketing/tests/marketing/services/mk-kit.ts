// The rig of `media_make`: a client with a generation plan for the
// piece `k1` (a still, two films and a voice priced past its
// estimate), the tool host over a scripted Media and a fake viewer.
import { fileInputs } from "./inputs-kit";
import {
  marketingFlagger, marketingScriptedClassifier, marketingScriptedMedia,
  marketingMemoryMakeAttempts, marketingStoreMakeAttempts, marketingTaskId,
  marketingTodoOf,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import { fakeViewer, type FakeViewerOptions } from "../media-fake";
import { CLIENT, PERIOD, m2aRig, storeDoc } from "./m2a-kit";

/** Which port keeps the attempts: the tests run on both. */
export const backing = { store: false };
export const PIECE = "k1";
/** The piece of a website build, whose task carries no key. */
export const SITE = "website";
export const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };

const asset = (more: Record<string, unknown>) => ({
  purpose: "A shot of the piece", references: [], after: [],
  attempts: 1, accept: ["It matches the brief", "No text in frame",
    "The light is the same across shots"],
  why: "The route table's row, set on 2026-12-07 by the operator",
  promptData: "A cup of coffee on a marble counter, warm light",
  settings: [{ key: "shape", value: "9:16" }], ...more });
let confirmedNow: string | undefined;
const conf = () => ({ key: "confirmed", value: confirmedNow
  ?? "brief,colours,words,sizes,rights" });

/** The plan body: still, film from it, and a voice that costs more. */
export const planBody = (b: any) => ({ ...b, assets: [
  asset({ id: "still-one", kind: "picture", attempts: 2,
    model: "nano_banana_3", estimate: 80_000, settings: [
      { key: "size", value: "1080x1920" }, { key: "seed", value: "7" },
      conf()] }),
  asset({ id: "shot-one", kind: "film-from-still", after: ["still-one"],
    model: "happy_wan", estimate: 600_000,
    settings: [{ key: "seconds", value: "4" }, conf()] }),
  asset({ id: "shot-two", kind: "film-from-words",
    model: "muse_video_2_0", estimate: 600_000,
    settings: [{ key: "seconds", value: "4" }, conf()] }),
  asset({ id: "voice-one", kind: "voice", model: "eleven_v4",
    estimate: 10_000, promptData: "A short line to be spoken.",
    settings: [{ key: "language", value: "en" }, conf()] }),
], rejected: [{ covers: ["still-one", "shot-one", "shot-two", "voice-one"],
  notApplicable: "The client's file names the one route." }],
  total: { total: 1_290_000 } });

export type MkOptions = { shotLedger?: unknown; firstShot?: unknown;
  /** The piece the stored plan is for; `k1` unless said. */
  piece?: string;
  confirmed?: string; viewer?: FakeViewerOptions;
  notConnected?: string[]; plan?: "signed-off" | "in-review" | "none";
  actual?: (r: any, n: number) => number;
  /** The film flow's folder, as the host reads it. */
  film?: (client: string, piece: string, asset: string) =>
    Promise<{ bytes: Uint8Array; record: unknown } | null> };

/** A rig with the plan as asked. */
export async function mkRig(o: MkOptions = {}) {
  const r = await m2aRig();
  confirmedNow = o.confirmed;
  const plan = o.plan ?? "signed-off";
  if (plan !== "none") {
    await storeDoc(r, "generation-plan", 1, plan, plan === "signed-off"
      ? { signOff: { by: "creative-director", date: "2026-12-06" } } : {},
    CLIENT, false, planBody, o.piece ? { key: o.piece } : {});
  }
  const m = marketingScriptedMedia({ files: r.ports.files,
    ...(o.notConnected ? { notConnected: o.notConnected } : {}),
    ...(o.actual ? { actual: o.actual } : {}) });
  const ports = { ...r.ports, media: m.media,
    viewer: fakeViewer(o.viewer ?? {}) };
  const flagger = marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const attempts = backing.store ? marketingStoreMakeAttempts(ports.store)
    : marketingMemoryMakeAttempts();
  const tools = marketingToolHost(ports, flagger, { make: { attempts,
    ...(o.film ? { film: o.film } : {}) },
    ...(o.shotLedger ? { shotLedger: o.shotLedger as never } : {}),
    ...(o.firstShot ? { firstShot: o.firstShot as never } : {}) });
  async function run(agent: string, artifact = "generation-plan",
    key: string | null = PIECE, kind = "start", version = 1) {
    const step = { kind, artifact, version, period: PERIOD, by: agent,
      ...(key === null ? {} : { key }) } as MarketingStep;
    const now = await ports.clock.now();
    const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
      agent: agent as never, artifact: artifact as never, step: kind,
      version, ...(key === null ? {} : { key }),
      todo: marketingTodoOf(step), builtFrom: [], period: PERIOD,
      state: "running" as const,
      createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
    await ports.store.create(CLIENT, "task", task);
    if (kind === "start" || kind === "submit") {
      await fileInputs(r, artifact);
    }
    return tools.forRun({ client: CLIENT, agent: agent as never, task,
      step });
  }
  return { ...r, ports, tools, media: m, run, client: CLIENT, attempts };
}
export type MkRig = Awaited<ReturnType<typeof mkRig>>;

/** The input of a making. */
export const make = (asset: string, key: string,
  extra: Record<string, unknown> = {}) => ({ client: CLIENT, act: "make",
  piece: PIECE, plan: { artifact: "generation-plan", version: 1 }, asset,
  key, ...extra, ...(extra.redo ? { redo: { cause: "prompt-fault",
    fix: "Do state the light in the prompt",
    ...(extra.redo as object) } } : {}) });

/** The input of a judgement. */
export const judge = (asset: string, attempt: number, verdict: string,
  extra: Record<string, unknown> = {}) => ({ client: CLIENT, act: "judge",
  piece: PIECE, plan: { artifact: "generation-plan", version: 1 }, asset,
  attempt, verdict, ...(verdict === "refuse" ? { cause: "prompt-fault" }
    : {}), ...extra });

export const maker = (r: MkRig) => r.run("generation-specialist");
export const reviewer = (r: MkRig) => r.run("quality-reviewer");

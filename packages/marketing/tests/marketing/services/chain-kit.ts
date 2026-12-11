// The chain tools' rig (round 69, C3): Nursery Nook, a recorded world
// for steps 1 to 10, a recorded maker and the real poster over a
// recorded connector. No outside call is made and no key is used.
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf, marketingToolHost, type ChainHost, type MakeAsk,
  type MakeAnswer,
} from "../../../src/marketing";
import { runSocialChain, type ChainResult }
  from "@payroll/marketing-social-chain";
import { memoryLog, postPiece, recordedConnector }
  from "@payroll/marketing-piece-post";
import type { MarketingStep } from "@payroll/engine/marketing";
import { createHash } from "node:crypto";
import { world, type Shape } from "../../../../social-chain/tests/world";
import { fx, uid } from "../kit";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";

export const MONTH = PERIOD;
export const sha = (b: Uint8Array) => createHash("sha256").update(b)
  .digest("hex");

/** Steps 1 to 10 take seconds on the recorded media: each shape runs
 * once for the whole file, and every rig's runner answers from it. */
const RAN = new Map<string, Promise<ChainResult>>();
const WORLDS = new Map<string, ReturnType<typeof world>>();
const worldOf = (shape: Shape | undefined) => {
  const k = JSON.stringify(shape ?? "standard");
  if (!WORLDS.has(k)) WORLDS.set(k, world(shape));
  return WORLDS.get(k)!;
};
const once = (shape: Shape | undefined, run: () => Promise<ChainResult>) => {
  const k = JSON.stringify(shape ?? "standard");
  if (!RAN.has(k)) RAN.set(k, run());
  return RAN.get(k)!;
};

export type Spy = { runs: number; makes: number; seen: string[] };

export async function chainRig(o: { shape?: Shape; maker?: boolean;
  off?: boolean; spend?: number } = {}) {
  const r = await m2aRig();
  const w = worldOf(o.shape);
  const spy: Spy = { runs: 0, makes: 0, seen: [] };
  const connectors = { instagram: recordedConnector("instagram"),
    tiktok: recordedConnector("tiktok"),
    youtube: recordedConnector("youtube") };
  const log = memoryLog();
  const store = r.ports.store;
  const maker = async (a: MakeAsk): Promise<MakeAnswer> => {
    spy.makes += 1;
    const spec = (a.record as any).plan.specs.find((s: any) =>
      s.id === a.piece);
    const sheet = (a.record as any).cost.pieces.find((s: any) =>
      s.id === a.piece);
    const put = async (name: string) => {
      const bytes = new TextEncoder().encode(`${name}:${a.piece}`);
      const f = await r.ports.files.put(a.client, { purpose: "media",
        bytes, extension: "mp4" });
      if (!f.ok) throw new Error(f.message);
      return { ref: f.ref, sha256: sha(bytes) };
    };
    const film = spec.kind === "reel" || spec.kind === "motion";
    return { ok: true, files: [await put("file")],
      cover: film ? await put("cover") : null,
      gate: { pass: true, kind: spec.kind },
      spendMicros: o.spend ?? Math.floor(sheet.costAedMicros / 2),
      sheetMicros: sheet.costAedMicros };
  };
  const chain: ChainHost = {
    ...(o.off ? { off: { run: "no key is given", make: "no key",
      post: "no key" } } : { run: async (ask) => {
      spy.runs += 1;
      return once(o.shape, () => runSocialChain({ ...w.input,
        url: ask.url, handle: ask.handle, name: ask.name, pkg: ask.pkg },
      w.seams));
    },
    ...(o.maker === false ? {} : { make: maker }),
    post: (piece, approval, slot) => postPiece(piece, approval, slot, {
      monthPaid: async () => true,
      authorised: async (_c, user) => user === "u-owner",
      connector: (n) => connectors[n], log,
      now: () => new Date("2026-12-11T08:00:00Z") }) }) };
  const ports = r.ports;
  const flagger = marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(ports, flagger, { chain });
  await store.create(CLIENT, "intake", { client: CLIENT, files: [],
    website: "https://nurserynook.example/", socialLinks: [{
      platform: "instagram",
      url: "https://www.instagram.com/nurserynook.ae/" }],
    notesData: "", submittedAt: "2026-12-06T09:00:00Z" });
  const as = async (agent: string, artifact = "proposal") => {
    const step = { kind: "start", artifact, version: 1, period: PERIOD,
      by: agent, key: `k-${agent}-${artifact}` } as MarketingStep;
    const now = await ports.clock.now();
    const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
      agent: agent as never, artifact: artifact as never, step: "start",
      version: 1, key: step.key, todo: marketingTodoOf(step),
      builtFrom: [], period: PERIOD, state: "running" as const,
      createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
    await store.create(CLIENT, "task", task);
    return tools.forRun({ client: CLIENT, agent: agent as never, task,
      step });
  };
  const pay = async () => {
    await store.create(CLIENT, "charge", fx("charge", CLIENT,
      { id: uid(61), state: "succeeded" }));
    const w2 = await store.create(CLIENT, "plan-approval",
      fx("plan-approval", CLIENT, { id: uid(62), period: MONTH,
        charge: uid(61) }));
    if (!w2.ok) throw new Error(w2.message);
  };
  const approve = async (piece: string, bytes: Uint8Array,
    cover?: Uint8Array) => {
    const w3 = await store.create(CLIENT, "piece-approval", { client: CLIENT,
      month: MONTH, piece, fingerprint: sha(bytes),
      ...(cover ? { coverFingerprint: sha(cover) } : {}), by: "u-owner",
      at: "2026-12-10T09:00:00Z" });
    if (!w3.ok) throw new Error(w3.message);
  };
  const call = async (h: any, tool: string, x: unknown) =>
    (await h.call(tool, x)) as { ok: boolean; message: string;
      output?: any };
  return { ...r, w, spy, as, pay, approve, call, connectors, log, store };
}
export type ChainRig = Awaited<ReturnType<typeof chainRig>>;
export const base = { client: CLIENT, month: MONTH };

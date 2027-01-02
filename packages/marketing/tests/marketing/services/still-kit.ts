// A social order of still posts, each still type in turn, each twice:
// our designer's, then the client's own photo. Real step loop and tools,
// scripted seats.
import { appendFileSync } from "node:fs";
import type { MarketingTask } from "@payroll/contract";
import { marketingApplyMove } from "@payroll/engine/marketing";
import { loadFixture } from "../../../../contract/tests/marketing-fixture";
import {
  marketingFlagger, marketingOrchestrator, marketingScriptedClassifier,
  type FinishRunner,
} from "../../../src/marketing";
import { fakeMedia, fakeViewer } from "../media-fake";
import { CLIENT, m2aRig, PERIOD, scriptOf } from "./m2a-kit";
import { marketingToolHost } from "./pointed-host";
import { onlyPieces, planned } from "./w1-kit";

const TYPES = ["carousel", "static", "story-set"] as const;
const PROFILE = { carousel: "instagram.carousel-item",
  static: "instagram.feed-image", "story-set": "instagram.story-image" };
type Row = Record<string, any>;

/** Slot `i`: the types in turn, each twice: ours, then the client's. */
export const slot = (i: number) => {
  const n = String(i + 1).padStart(3, "0");
  return { id: `rim_202612_${n}`, key: `rim-202612-${n}`,
    type: TYPES[Math.floor(i / 2) % 3]!, theirs: i % 2 === 1,
    file: `photo-${n}.jpg` };
};

function calendarOf(count: number): Row {
  const b = (loadFixture("content-calendar") as { body: Row }).body;
  const rows = (k: string, more: (s: ReturnType<typeof slot>) => Row) =>
    Array.from({ length: count }, (_, i) => ({ ...b[k][0],
      id: slot(i).id, ...more(slot(i)) }));
  return { ...b, calendarHeader: { ...b["calendarHeader"], month:
    "2026-12" },
  postSlots: rows("postSlots", () => ({ platform: "instagram" })),
  postContent: rows("postContent", (s) =>
    ({ contentType: s.type, made: "studio" })),
  postMessage: rows("postMessage", () => ({ language: "en" })),
  postAttentionCase: rows("postAttentionCase", () => ({})),
  postAssetsAndApprovals: rows("postAssetsAndApprovals", () => ({})) };
}

/** What the film producer writes of a client's photo once files have
 * come: the file that is it, or what is still missing; `silent`: nothing. */
export type Desk = Map<string, { file?: string; missing?: string }
  | "silent">;

/** The seat's plan of a client's own photo names the file; where it is
 * not among those the task lists, it says what is still missing. */
function script(count: number, desk: Desk) {
  return (t: MarketingTask) => {
    const s = scriptOf(t)!;
    const of = Array.from({ length: count }, (_, i) => slot(i))
      .find((x) => x.key === t.key);
    const again = t.artifact === "production-plan" && of?.theirs
      && t.version > 1 ? desk.get(of.key) ?? (t.todo.includes(`${of.file} (`)
        ? {} : { missing: `the photo ${of.file} has not come yet` }) : {};
    if (again === "silent") return { calls: [] };
    for (const c of s.calls) {
      const d = (c.input as Row)["document"];
      if (d?.envelope?.artifact !== "production-plan" || !of?.theirs) {
        continue;
      }
      d.body.routes = [{ part: "The still", route: "supplied-by-client",
        file: of.file, reason: "The client's own photo of the product.",
        ...again }];
    }
    return s;
  };
}

const runner: FinishRunner = async (q) => ({ ok: true, out: { frames: [],
  measures: {}, device: "cpu", machineMs: 10, pictures: (q.profiles ?? [])
    .map((p, slide) => ({ profile: p, slide, ratio: "1:1", width: 1080,
      height: 1080, from: "master" as const, encoding: "jpeg",
      ref: `${q.client}/media/${q.piece}.jpg` })),
} });

/** `broken`: the finishing runner fails every export. */
export async function rig(count: number, broken = false,
  desk: Desk = new Map()) {
  const r = await m2aRig({ script: script(count, desk) });
  await planned(r, calendarOf(count));
  const media = fakeMedia(r.ports.files);
  const ports = { ...r.ports, media: media.media,
    viewer: fakeViewer({ deaf: true }) };
  const base = marketingToolHost(ports, marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) }),
  { finish: { runner: broken ? async () => ({ ok: false,
    why: "the program stopped" }) as never : runner } });
  const sheet = await ports.files.put(CLIENT, { purpose: "other",
    extension: "json", bytes: new TextEncoder().encode("{}") });
  if (!sheet.ok) throw new Error(sheet.message);
  const refused: string[] = [];
  const tools = { ...base, forRun: (run: any) => {
    const host: any = base.forRun(run);
    return Object.assign(Object.create(host), { call: async (name: string,
      input: unknown) => {
      if (name === "artifact_submit"
        && run.task.artifact === "design-deliverable") {
        const err = await exportStill(host, run.task.key, sheet.ref, count);
        if (err) refused.push(`${run.task.key}: ${err}`);
      }
      return host.call(name, input);
    } });
  } } as typeof base;
  const orch = marketingOrchestrator(ports, { run:
    r.host.capabilities.run, tools, meter: r.meter }, { order: onlyPieces,
    maxRuns: 2000,
    periodRuns: 4000 });
  return { ...r, ports, orch, refused };
}
type Rig = Awaited<ReturnType<typeof rig>>;

/** What a designer does before filing the design: the still exported. */
async function exportStill(host: any, key: string, sheet: string,
  count: number) {
  const s = Array.from({ length: count }, (_, i) => slot(i))
    .find((x) => x.key === key)!;
  const a = await host.call("film_finish", { client: CLIENT, piece: key,
    act: "export-picture", key: `export-${key}`, timeline: sheet,
    profiles: [PROFILE[s.type]] });
  if (!a.ok) return String(a.message);
  const done = await host.call("film_finish", { client: CLIENT, piece: key,
    act: "wait", job: a.output.job });
  return done.output?.state === "done" ? null : String(done.output?.why);
}

/** The client's yes on what waits for it. */
async function approve(r: Rig, s: any) {
  const l: any = await r.ports.store.list(CLIENT, "document", (d: any) =>
    d.envelope.artifact === s.artifact && d.envelope.version === s.version
    && d.key === s.key);
  for (const g of l.records) {
    const m = marketingApplyMove(g.record.envelope, { kind:
      "client-approve", name: "Faisal", role: "Owner", date: "2026-12-06",
      proof: "screen" }, { today: "2026-12-06", major: false,
      newerSignedOff: false });
    if (m.ok) {
      await r.ports.store.replace(CLIENT, "document",
        { ...g.record, envelope: m.envelope }, g.version);
    }
  }
}

export async function walk(r: Rig) {
  for (let i = 0; i < 30; i += 1) {
    const w = await r.orch.runClient({ client: CLIENT, period: PERIOD });
    if (!w.ok) throw new Error(w.message);
    const ask = w.walk.waiting.filter((s) => s.kind === "client-approve"
      && s.artifact === "copy-deliverable");
    if (w.walk.ran.length === 0) {
      if (ask.length === 0 || i > 20) return;
    }
    for (const s of ask) await approve(r, s);
  }
  throw new Error("the walk did not settle");
}

export const listed = async (r: Rig, kind: "document" | "post" | "alarm"
  | "action") => ((await r.ports.store.list(CLIENT, kind)) as any).records
  .map((x: any) => x.record);
export const keysOf = async (r: Rig, artifact: string) => (await listed(r,
  "document")).filter((d: any) => d.envelope.artifact === artifact)
  .map((d: any) => d.key).sort();

export const say = (line: string) => {
  const out = process.env["STILL_JOURNEY_OUT"];
  if (out) appendFileSync(out, `${line}\n`);
};

/** The order's job, as signup opens it. */
export async function job(r: Rig) {
  for (const [kind, record] of [["client-file", { client: CLIENT,
    number: "C-0001", strict: false, createdAt: "2026-12-01T09:00:00Z" }],
  ["job", { client: CLIENT, number: "C-0001-J001", n: 1, kind: "website",
    title: "Social", order: `${CLIENT}-2026-12-01-31d`,
    openedBy: { kind: "system",
      id: "test" }, openedAt: "2026-12-01T09:00:00Z" }]] as const) {
    const made = await r.ports.store.create(CLIENT, kind, record as never);
    if (!made.ok && made.code !== "exists") throw new Error(made.message);
  }
}

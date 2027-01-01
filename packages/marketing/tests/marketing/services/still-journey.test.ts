// A social order of 12 and of 24 still posts, each still type once our
// designer's and once the client's own photo, through the real step
// loop and tools with scripted seats: planned, designed, exported,
// released and made a post due at its slot. STILL_JOURNEY_OUT=<file>
// keeps the run.
import { appendFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { MarketingTask } from "@payroll/contract";
import { marketingApplyMove } from "@payroll/engine/marketing";
import { loadFixture } from "../../../../contract/tests/marketing-fixture";
import {
  marketingAwaitedFiles, marketingFlagger, marketingMakePosts,
  marketingOrchestrator, marketingRecordUpload, marketingScriptedClassifier,
  type FinishRunner,
} from "../../../src/marketing";
import { fakeMedia, fakeViewer } from "../media-fake";
import { CLIENT, m2aRig, PERIOD, scriptOf } from "./m2a-kit";
import { marketingToolHost } from "./pointed-host";
import { onlyPieces, planned, put } from "./w1-kit";

const TYPES = ["carousel", "static", "story-set"] as const;
const PROFILE = { carousel: "instagram.carousel-item",
  static: "instagram.feed-image", "story-set": "instagram.story-image" };
type Row = Record<string, any>;

/** Slot `i`: the types in turn, each twice: ours, then the client's. */
const slot = (i: number) => {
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

/** The seat's plan of a client's own photo names the file. */
function script(count: number) {
  return (t: MarketingTask) => {
    const s = scriptOf(t)!;
    const of = Array.from({ length: count }, (_, i) => slot(i))
      .find((x) => x.key === t.key);
    for (const c of s.calls) {
      const d = (c.input as Row)["document"];
      if (d?.envelope?.artifact !== "production-plan" || !of?.theirs) {
        continue;
      }
      d.body.routes = [{ part: "The still", route: "supplied-by-client",
        file: of.file, reason: "The client's own photo of the product." }];
    }
    return s;
  };
}

const runner: FinishRunner = async (q) => ({ ok: true, out: { frames: [],
  measures: {}, device: "cpu", machineMs: 10, pictures: (q.profiles ?? [])
    .map((p) => ({ profile: p, ref: `${q.client}/media/${q.piece}.jpg` })),
} });

async function rig(count: number) {
  const r = await m2aRig({ script: script(count) });
  await planned(r, calendarOf(count));
  const media = fakeMedia(r.ports.files);
  const ports = { ...r.ports, media: media.media,
    viewer: fakeViewer({ deaf: true }) };
  const base = marketingToolHost(ports, marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) }),
  { finish: { runner } });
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

async function walk(r: Rig) {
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

const listed = async (r: Rig, kind: "document" | "post" | "alarm"
  | "action") => ((await r.ports.store.list(CLIENT, kind)) as any).records
  .map((x: any) => x.record);
const keysOf = async (r: Rig, artifact: string) => (await listed(r,
  "document")).filter((d: any) => d.envelope.artifact === artifact)
  .map((d: any) => d.key).sort();

const say = (line: string) => {
  const out = process.env["STILL_JOURNEY_OUT"];
  if (out) appendFileSync(out, `${line}\n`);
};

describe.each([12, 24])("an order of %i still posts", (count) => {
  const slots = Array.from({ length: count }, (_, i) => slot(i));
  const ours = slots.filter((s) => !s.theirs).map((s) => s.key);

  it("posts every slot, the client's own photos once they come",
    async () => {
      const r = await rig(count);
      await walk(r);
      await marketingMakePosts(r.ports.store as never, CLIENT);
      // every slot is planned; only our own designs can be made yet
      expect(await keysOf(r, "production-plan"))
        .toEqual(slots.map((s) => s.key));
      expect(await keysOf(r, "design-deliverable")).toEqual(ours);
      expect(await listed(r, "post")).toHaveLength(ours.length);
      const waits = await marketingAwaitedFiles(r.ports.store, CLIENT);
      expect(waits.files.map((f) => f.file).sort())
        .toEqual(slots.filter((s) => s.theirs).map((s) => s.file));
      const exports = async () => (await listed(r, "alarm"))
        .filter((a: any) => String(a.subject).startsWith("export "));
      expect(await exports()).toEqual([]);
      say(`${count} posts: ${ours.length} made; waiting on the client for `
        + waits.files.map((f) => f.file).sort().join(", "));

      for (const s of slots.filter((x) => x.theirs)) {
        const sent = await marketingRecordUpload(r.ports.store, {
          client: CLIENT, jobNumber: "C-0001-J001", name: s.file,
          bytes: new TextEncoder().encode(s.file),
          at: "2026-12-07T09:00:00Z" });
        expect(sent.ok).toBe(true);
      }
      await walk(r);
      await marketingMakePosts(r.ports.store as never, CLIENT);
      expect(r.refused).toEqual([]);
      const posts = await listed(r, "post");
      expect(posts).toHaveLength(count);
      for (const p of posts) expect(p.media, p.id).toHaveLength(1);
      const due = (await listed(r, "action"))
        .filter((a: any) => a.payload.type === "post");
      expect(due).toHaveLength(count);
      for (const p of posts) {
        expect(due.find((a: any) => a.payload.ref === p.id)?.dueAt, p.id)
          .toBe(p.dueAt);
      }
      expect(await exports()).toEqual([]);
      say(`after the photos: ${posts.length} posts, each with its file and `
        + `due at its slot; export rows: ${(await exports()).length}`);
    }, 600_000);
});

describe("an order that ran before a still had a plan", () => {
  it("makes its signed design anew once the plan is signed", async () => {
    const r = await rig(1);
    const key = slot(0).key;
    await put(r, "copy-deliverable", "signed-off", {}, key);
    await put(r, "design-deliverable", "signed-off", {}, key);
    await walk(r);
    await marketingMakePosts(r.ports.store as never, CLIENT);
    const designs = (await listed(r, "document")).filter((d: any) =>
      d.envelope.artifact === "design-deliverable");
    expect(designs.map((d: any) => d.envelope.version).sort())
      .toEqual([1, 2]);
    expect(r.refused).toEqual([]);
    const posts = await listed(r, "post");
    expect(posts).toHaveLength(1);
    expect(posts[0].media).toHaveLength(1);
    expect((await listed(r, "alarm")).filter((a: any) =>
      String(a.subject).startsWith("export "))).toEqual([]);
    say("a signed design with no plan: planned, made anew as v2, posted");
  }, 600_000);
});

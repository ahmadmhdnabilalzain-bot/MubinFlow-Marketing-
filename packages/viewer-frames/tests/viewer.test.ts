import { describe, expect, it } from "vitest";
import { MarketingViewerReport } from "@payroll/contract";
import { createFrameViewer, sampleTimes } from "../src";
import type { ViewerEvent } from "../src";
import { QUESTIONS, SEEN } from "../src/questions";
import { clock, good, scripted, stillRig } from "./kit";
import { STILL_SEEN } from "../src/questions";

const SEEN_IDS = STILL_SEEN.map((q) => q.id);

const SOUND = ["lips-and-sound", "names-and-prices-said", "voice-tone",
  "music-mood-and-tempo"];

async function run(answers: unknown, extra: object = {}) {
  const { files, file } = await stillRig();
  const events: ViewerEvent[] = [];
  const session = scripted(async (r) => {
    const shown = await r.dispatch("show_frames", {});
    if (answers !== undefined) await r.dispatch("submit_report", answers);
    return shown.images.length;
  });
  const v = createFrameViewer({ files, session, model: "stand-in", clock,
    sink: { event: (e) => { events.push(e); } }, ...extra });
  return { out: await v.watch("demo-cafe", file), session, events, file,
    files, v };
}

describe("sampling", () => {
  it("takes the first, the last and an even spread, bounded", () => {
    const t = sampleTimes(1000, 8);
    expect(t[0]).toBe(0);
    expect(t.at(-1)).toBe(880);
    expect(t.length).toBe(4);
    expect(sampleTimes(60_000, 8).length).toBe(8);
    expect(sampleTimes(60_000, 99).length).toBe(16);
    expect(sampleTimes(60_000, 1).length).toBe(4);
  });
});

describe("watch", () => {
  it("shows frames and returns a report that matches the contract",
    async () => {
      const a = SEEN_IDS.map((q) => good(q, { toFrame: 1 }));
      const { out, session } = await run({ answers: a });
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      expect(MarketingViewerReport.safeParse(out.report).success).toBe(true);
      expect(session.shown[0]).toBe(1);
      expect(out.report.cost).toBe(4321);
      const m = out.report.answers.find((x) => x.question === "motion")!;
      expect(m.result).toBe("not-applicable");
    });

  it("never answers a question about sound, and says why", async () => {
    const { out } = await run({ answers: [...SEEN_IDS, ...SOUND]
      .map((q) => good(q)) });
    if (!out.ok) throw new Error("refused");
    for (const q of SOUND) {
      const a = out.report.answers.find((x) => x.question === q)!;
      expect(a.result).not.toBe("answered");
    }
  });

  it("tells the model nothing of the maker and gives no sound tool",
    async () => {
      const { session } = await run({ answers: [] });
      const r = session.seen[0]!;
      expect(r.native).toEqual([]);
      expect(r.tools.map((t) => t.name)).toEqual(
        ["show_frames", "submit_report"]);
      for (const q of SOUND) expect(r.first).not.toContain(q);
      expect(`${r.system}${r.first}`).not.toMatch(/made by|intended/i);
    });

  it("marks an unusable or missing answer not answered", async () => {
    const a = [good("first-frame-stops-a-scroll", { toFrame: 1 }),
      good("artefacts", { confidence: 7 }),
      good("product-true", { toFrame: 99 })];
    const { out } = await run({ answers: a });
    if (!out.ok) throw new Error("refused");
    const by = (q: string) => out.report.answers
      .find((x) => x.question === q)!;
    expect(by("first-frame-stops-a-scroll").result).toBe("answered");
    expect(by("artefacts").result).toBe("not-answered");
    expect(by("product-true").result).toBe("not-answered");
    expect(by("words-on-screen-readable").result).toBe("not-answered");
  });

  it("reports every question not answered when no report comes",
    async () => {
      const { out } = await run(undefined);
      if (!out.ok) throw new Error("refused");
      expect(out.report.answers.filter((x) => x.result === "answered"))
        .toEqual([]);
    });

  it("records frames by reference, the questions, model and answer",
    async () => {
      const a = good("one-thing-remembered", { toFrame: 1 });
      const { events, files } = await run({ answers: [a] });
      const e = events[0]!;
      expect(e.model).toBe("stand-in");
      expect(e.questions.length).toBe(11);
      expect(e.frames.length).toBe(1);
      expect(JSON.stringify(e.submitted)).toContain("Looks steady");
      const read = await files.read("demo-cafe", e.frames[0]!.ref);
      expect(read.ok).toBe(true);
      expect(e.end.costMicros).toBe(4321);
    });

  it("lays reference frames beside the file", async () => {
    const { files, file } = await stillRig();
    const ref = await files.put("demo-cafe", { purpose: "evidence",
      bytes: new Uint8Array([255, 216, 255, 217]), extension: "jpg" });
    if (!ref.ok) throw new Error("put");
    const session = scripted(async (r) => (await r.dispatch(
      "show_frames", {})).images.length);
    const v = createFrameViewer({ files, session, model: "m", clock,
      references: [ref.ref] });
    await v.watch("demo-cafe", file);
    expect(session.shown[0]).toBe(2);
    expect(session.seen[0]!.first).toContain("1 reference frame");
  });

  it("refuses a missing file, another client's file and a non-video",
    async () => {
      const { v, files, file } = await run({ answers: [] });
      const miss = await v.watch("demo-cafe", "files/demo-cafe/none.mp4");
      expect(!miss.ok && miss.code).toMatch(/not-found|client-mismatch/);
      const other = await v.watch("demo-shop", file);
      expect(!other.ok && other.code).toMatch(/client-mismatch|not-found/);
      const junk = await files.put("demo-cafe", { purpose: "media",
        bytes: new TextEncoder().encode("not a video"), extension: "mp4" });
      if (!junk.ok) throw new Error("put");
      const r = await v.watch("demo-cafe", junk.ref);
      expect(!r.ok && r.code).toBe("invalid-input");
      const bad = await v.watch("Bad Client", file);
      expect(!bad.ok && bad.code).toBe("invalid-input");
    });
});

describe("listen", () => {
  it("answers not-answered for every question, without the model",
    async () => {
      const { v, file, session } = await run({ answers: [] });
      const n = session.seen.length;
      const out = await v.listen("demo-cafe", file);
      if (!out.ok) throw new Error("refused");
      expect(out.report.answers.length).toBe(11);
      expect(out.report.answers.every((a) => a.result === "not-answered"
        && a.reasonData === "This viewer cannot hear.")).toBe(true);
      expect(out.report.cost).toBe(0);
      expect(session.seen.length).toBe(n);
    });
  it("asks the three questions of attention, from pictures alone", () => {
    const ids = ["about-after-two-seconds", "first-frame-stops-a-scroll",
      "one-thing-remembered"];
    for (const id of ids) {
      const q = QUESTIONS.find((x) => x.id === id);
      expect(q?.needsSound).toBe(false);
      expect(SEEN.map((x) => x.id)).toContain(id);
      expect(q?.ask).not.toMatch(/intended|meant to|made by/i);
    }
  });
});

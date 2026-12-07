import { describe, expect, it } from "vitest";
import { MarketingViewerReport } from "@payroll/contract";
import { QUESTIONS } from "@payroll/marketing-viewer-frames";
import { createAvViewer } from "../src";
import type { AvEvent } from "../src";
import {
  allGood, clip, good, ok, raw, rig, scripted,
} from "./kit";

async function run(reply: unknown, over: Record<string, unknown> = {}) {
  const { cfg, file, files } = await rig(over);
  const http = scripted(typeof reply === "string" ? ok(reply)
    : ok(JSON.stringify(reply)));
  const events: AvEvent[] = [];
  const sink = { event: (e: AvEvent) => { events.push(e); } };
  const v = createAvViewer({ ...cfg, http, ...over, sink } as never);
  return { v, http, events, file, files, cfg };
}

describe("watch", () => {
  it("answers every question, sound included, in the contract's shape",
    async () => {
      const { v, file, http } = await run(allGood());
      const out = await v.watch("demo-cafe", file);
      if (!out.ok) throw new Error(out.message);
      expect(MarketingViewerReport.safeParse(out.report).success).toBe(true);
      expect(out.report.answers.every((a) => a.result === "answered"))
        .toBe(true);
      expect(http.seen.length).toBe(1);
      const r = http.seen[0]!;
      expect(r.headers["x-goog-api-key"]).toBe("test-key-123");
      const body = JSON.parse(String(r.body)) as {
        model: string; input: { type: string; data?: string;
          mime_type?: string; text?: string }[] };
      expect(body.input[0]!.type).toBe("video");
      expect(body.input[0]!.mime_type).toBe("video/mp4");
      for (const q of QUESTIONS) {
        expect(body.input[1]!.text).toContain(q.id);
      }
      expect(body.input[1]!.text).not.toContain("the first message");
      expect(body.input[1]!.text).not.toMatch(/made by|intended|demo-cafe/i);
      expect(out.report.model).toBe(body.model);
      expect(out.report.cost).toBeGreaterThan(0);
    });

  it("is one viewing: listen asks nothing new and costs nothing",
    async () => {
      const { v, file, http } = await run(allGood());
      const a = await v.watch("demo-cafe", file);
      const b = await v.listen("demo-cafe", file);
      if (!a.ok || !b.ok) throw new Error("refused");
      expect(http.seen.length).toBe(1);
      expect(b.report.cost).toBe(0);
      expect(b.report.answers).toEqual(a.report.answers);
    });

  it("records the call by table, with no key and no bytes", async () => {
    const { v, file, events } = await run(allGood());
    await v.watch("demo-cafe", file);
    const e = events[0]!;
    expect(e.provider).toBe("google-gemini");
    expect(e.sentAs).toBe("inline");
    expect(e.costBasis).toBe("by table");
    expect(e.costMicros).toBe(e.estimateMicros);
    expect(JSON.stringify(e)).not.toContain("test-key-123");
  });

  it("marks a badly shaped reply a failed viewing", async () => {
    const { v, file } = await run("I liked it a lot.");
    const out = await v.watch("demo-cafe", file);
    if (!out.ok) throw new Error("refused");
    expect(out.report.answers.every((a) => a.result === "not-answered"))
      .toBe(true);
  });

  it("marks only the unusable answers not answered", async () => {
    const a = allGood().answers;
    a[0] = good("motion", { confidence: 7 });
    a[1] = good("artefacts", { to: "09:59" });
    a[2] = good("lips-and-sound", { from: "00:01", to: "00:00" });
    a[3] = { ...good("product-true"), problemFound: "no" } as never;
    const some = a.filter((x) => x.question !== "words-on-screen-readable");
    const { v, file } = await run({ answers: some });
    const out = await v.watch("demo-cafe", file);
    if (!out.ok) throw new Error("refused");
    const by = (q: string) => out.report.answers
      .find((x) => x.question === q)!;
    for (const q of ["motion", "artefacts", "lips-and-sound",
      "product-true", "words-on-screen-readable"]) {
      expect(by(q).result).toBe("not-answered");
    }
    expect(by("voice-tone").result).toBe("answered");
  });

  it("answers not-applicable with its reason", async () => {
    const a = allGood().answers;
    a[2] = { question: "lips-and-sound", result: "not-applicable",
      reason: "nobody speaks" } as never;
    const { v, file } = await run({ answers: a });
    const out = await v.watch("demo-cafe", file);
    if (!out.ok) throw new Error("refused");
    expect(out.report.answers[2]).toEqual({ question: "lips-and-sound",
      result: "not-applicable", reasonData: "nobody speaks" });
  });

  it("turns a provider refusal into a failed viewing at no cost",
    async () => {
      const { cfg, file } = await rig();
      const http = scripted(raw(429, "slow down"));
      const v = createAvViewer({ ...cfg, http });
      const out = await v.watch("demo-cafe", file);
      if (!out.ok) throw new Error("refused");
      expect(out.report.cost).toBe(0);
      expect(out.report.answers[0]).toMatchObject({
        result: "not-answered" });
    });
});

describe("what may be sent", () => {
  it("sends nothing unless the client's record allows it", async () => {
    for (const over of [{ mayLeave: undefined }, { mayLeave: () => false },
      { paidTier: false }]) {
      const { v, file, http } = await run(allGood(), over);
      const out = await v.watch("demo-cafe", file);
      expect(!out.ok && out.code).toBe("not-connected");
      expect(http.seen.length).toBe(0);
    }
  });

  it("refuses over the ceiling, and a stale price, before the call",
    async () => {
      for (const over of [{ ceilingMicros: 10 }, { maxPriceAgeDays: -1 },
        { model: "gemini-unknown" }]) {
        const { v, file, http } = await run(allGood(), over);
        const out = await v.watch("demo-cafe", file);
        expect(out.ok).toBe(false);
        expect(http.seen.length).toBe(0);
      }
    });

  it("refuses a bad client, another's file, a non-film and silence",
    async () => {
      const { v, file, files } = await run(allGood());
      const bad = await v.watch("Bad Client", file);
      expect(!bad.ok && bad.code).toBe("invalid-input");
      const other = await v.watch("demo-shop", file);
      expect(!other.ok && other.code).toMatch(/mismatch|not-found/);
      const junk = await files.put("demo-cafe", { purpose: "media",
        bytes: new TextEncoder().encode("not a film"), extension: "mp4" });
      if (!junk.ok) throw new Error("put");
      const j = await v.watch("demo-cafe", junk.ref);
      expect(!j.ok && j.code).toBe("invalid-input");
    });

  it("a missing key is a failed viewing, not a call", async () => {
    const { v, file, http } = await run(allGood(), { keyRef: "secret:x:y" });
    const out = await v.watch("demo-cafe", file);
    if (!out.ok) throw new Error("refused");
    expect(http.seen.length).toBe(0);
    expect(out.report.answers.every((a) => a.result === "not-answered"))
      .toBe(true);
  });
});

describe("a large film", () => {
  it("goes through the Files API in the page's steps, then is deleted",
    async () => {
      const { cfg, file } = await rig();
      const seq: string[] = [];
      const http = scripted((r) => {
        seq.push(`${r.method} ${r.url.replace(/^https:\/\/[^/]+/, "")}`);
        if (r.url.endsWith("/upload/v1beta/files")) {
          return raw(200, "{}", { "x-goog-upload-url":
            "https://up.example/session1" });
        }
        if (r.url === "https://up.example/session1") {
          return raw(200, JSON.stringify({ file: {
            uri: "https://g/files/abc", name: "files/abc" } }));
        }
        if (r.method === "GET") return raw(200, JSON.stringify({
          state: seq.filter((s) => s.startsWith("GET")).length < 2
            ? "PROCESSING" : "ACTIVE" }));
        if (r.method === "DELETE") return raw(200);
        return ok(JSON.stringify(allGood()));
      });
      const v = createAvViewer({ ...cfg, http, inlineMaxBytes: 10 });
      const out = await v.watch("demo-cafe", file);
      if (!out.ok) throw new Error(out.message);
      expect(seq).toEqual(["POST /upload/v1beta/files",
        "POST /session1", "GET /v1beta/files/abc",
        "GET /v1beta/files/abc", "POST /v1beta/interactions",
        "DELETE /v1beta/files/abc"]);
      const ask = JSON.parse(String(http.seen[4]!.body)) as {
        input: { uri?: string }[] };
      expect(ask.input[0]!.uri).toBe("https://g/files/abc");
      expect(clip().length).toBeGreaterThan(10);
    });
});

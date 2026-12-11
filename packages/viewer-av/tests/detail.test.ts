// The detail schema, its parser and the live route, on the scripted
// seam with a recorded reply. No call is made to any provider.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  askDetail, depth, DETAIL_SCHEMA, INLINE_MAX_BYTES, parseDetail,
  type Seams,
} from "../src";
import { clip, ok, raw, scripted } from "./kit";

export const RECORDED = {
  topic: "an oak cot", offer: "free delivery", callToAction: "Order now",
  hook: { what: "close shot of the cot with a title in 1 s" },
  shots: [
    { from: 0, to: 1.5, framing: "close", cameraMove: "push in",
      subject: "cot", action: "turns", transitionOut: "hard cut",
      text: "Oak cot", origin: "filmed" },
    { from: 1.5, to: 4, framing: "wide", cameraMove: "static",
      subject: "nursery", action: "none", transitionOut: "none",
      text: "", origin: "generated" }],
  effects: [{ kind: "zoom", from: 0, to: 1.5, note: "slow push" },
    { kind: "text-animation", from: 0.4, to: 1.2, note: "pop in" }],
  sound: { music: { present: true, mood: "warm, light" },
    voice: { kind: "human", language: "Arabic", dialect: "Gulf",
      transcript: [{ from: 0.2, to: 1.8, text: "مرحبا" }] },
    effects: [{ at: 1.5, what: "whoosh" }] },
};

const seams = (http: Seams["http"]): Seams => ({ http,
  key: async () => "k", sleep: async () => undefined,
  today: "2026-12-10", random: () => 0 });

describe("the detail schema", () => {
  it("is shallow enough for the provider", () => {
    expect(depth(DETAIL_SCHEMA)).toBeLessThanOrEqual(6);
  });
  it("reads the recorded reply, fenced or plain", () => {
    const j = JSON.stringify(RECORDED);
    expect(parseDetail(j)).toEqual({ ok: true, value: RECORDED });
    expect(parseDetail("```json\n" + j + "\n```").ok).toBe(true);
  });
  it("refuses a reply with a key nobody asked for", () => {
    const r = parseDetail(JSON.stringify({ ...RECORDED, views: 9 }));
    expect(r.ok).toBe(false);
  });
  it("refuses a span that ends before it starts", () => {
    const bad = { ...RECORDED, shots: [{ ...RECORDED.shots[0]!,
      from: 3, to: 1 }] };
    expect(parseDetail(JSON.stringify(bad))).toEqual({ ok: false,
      why: "a span ends before it starts" });
  });
  it("refuses an unknown effect kind", () => {
    const bad = { ...RECORDED, effects: [{ kind: "sparkle", from: 0,
      to: 1, note: "" }] };
    expect(parseDetail(JSON.stringify(bad)).ok).toBe(false);
  });
});

describe("asking for the detail of a local file", () => {
  const file = () => {
    const f = path.join(mkdtempSync(path.join(tmpdir(), "det-")), "c.mp4");
    writeFileSync(f, clip());
    return f;
  };
  it("sends the schema and the whole file, and reads the reply", async () => {
    const h = scripted(ok(JSON.stringify(RECORDED)));
    const r = await askDetail(file(), seams(h));
    expect(r.ok && r.detail).toEqual(RECORDED);
    const body = JSON.parse(h.seen[0]!.body as string);
    expect(body.response_format.schema).toEqual(DETAIL_SCHEMA);
    expect(body.input[0].type).toBe("video");
  });
  it("says why when the reply is not the shape", async () => {
    const h = scripted(ok('{"topic":"x"}'));
    const r = await askDetail(file(), seams(h));
    expect(r.ok).toBe(false);
  });
  it("says why when the provider refuses", async () => {
    const h = scripted(raw(400, "bad"));
    const r = await askDetail(file(), seams(h));
    expect(!r.ok && r.why).toContain("refused (400)");
  });
  it("sends a file over 14 MB through the Files API", async () => {
    const f = path.join(mkdtempSync(path.join(tmpdir(), "big-")), "b.mp4");
    writeFileSync(f, new Uint8Array(INLINE_MAX_BYTES + 1));
    const G = "https://generativelanguage.googleapis.com";
    const h = scripted((r) => {
      if (r.method === "DELETE") return raw(200);
      if (r.method === "GET") return raw(200, '{"state":"ACTIVE"}');
      if (r.url.endsWith("/upload/v1beta/files")) return raw(200, "{}",
        { "x-goog-upload-url": `${G}/upload/v1beta/files?upload_id=d1` });
      if (r.url.includes("upload_id=d1")) return raw(200, JSON.stringify(
        { file: { uri: `${G}/v1beta/files/d1`, name: "files/d1" } }));
      return ok(JSON.stringify(RECORDED));
    });
    const r = await askDetail(f, seams(h));
    expect(r.ok && r.detail).toEqual(RECORDED);
    const ask = h.seen.find((x) => x.url.endsWith("/interactions"))!;
    expect(JSON.parse(ask.body as string).input[0]).toEqual({
      type: "video", uri: `${G}/v1beta/files/d1`, mime_type: "video/mp4" });
    expect(h.seen.at(-1)!.method).toBe("DELETE");
  });
});

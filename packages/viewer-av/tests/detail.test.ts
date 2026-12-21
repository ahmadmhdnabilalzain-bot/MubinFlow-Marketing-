// The detail schema, its parser and the live route, on the scripted
// model door with a recorded reply. No call is made to any model.
import { describe, expect, it } from "vitest";
import { askDetail, depth, DETAIL_SCHEMA, parseDetail } from "../src";
import { answer, clipFile, scripted } from "./kit";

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
  it("sends the note and the schema, and reads the reply", async () => {
    const ask = scripted(answer(JSON.stringify(RECORDED)));
    const r = await askDetail(clipFile(), { ask });
    expect(r.ok && r.detail).toEqual(RECORDED);
    const q = ask.seen[0]!;
    expect(q.parts.some((p) => p.type === "image")).toBe(false);
    expect(q.prompt).toContain(JSON.stringify(DETAIL_SCHEMA));
    expect(q.model).toBe("claude-opus-5-6");
  });
  it("says why when the reply is not the shape", async () => {
    const r = await askDetail(clipFile(),
      { ask: scripted(answer('{"topic":"x"}')) });
    expect(r.ok).toBe(false);
  });
  it("says why when the model gives no answer", async () => {
    const r = await askDetail(clipFile(),
      { ask: scripted(new Error("claude exited 1")) });
    expect(!r.ok && r.why).toContain("claude exited 1");
  });
  it("refuses a file that is no film, before any call", async () => {
    const ask = scripted(answer("{}"));
    const r = await askDetail(__filename, { ask });
    expect(r.ok).toBe(false);
    expect(ask.seen).toHaveLength(0);
  });
});

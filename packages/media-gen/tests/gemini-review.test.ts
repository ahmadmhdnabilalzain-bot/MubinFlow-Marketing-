// The Gemini 4 Neon review call against a scripted stand-in. No
// live call, no real key.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  GEMINI_REVIEW_MODEL, geminiReview, reviewMime,
} from "../src";
import { enc, json, scripted } from "./kit";

const RELAY = "https://relay.example.test";
const PIC = { name: "r1.jpg", bytes: new Uint8Array([1, 2, 3]) };
const answer = (text: string, usage: object = { promptTokenCount: 1000,
  candidatesTokenCount: 200, thoughtsTokenCount: 300 }) => json(200, {
  candidates: [{ content: { parts: [{ text }] }, finishReason: "STOP" }],
  usageMetadata: usage });
const body = (r: { body?: string }) => JSON.parse(r.body ?? "{}");

describe("a review from Gemini 4 Neon", () => {
  it("sends system, task and files through the relay with a User-Agent",
    async () => {
      const s = scripted(() => answer("Ranked: r2."));
      const r = await geminiReview({ http: s.http, key: "", relay: RELAY },
        { system: "You are the director.", task: "Judge these.",
          files: [PIC, { name: "t.WAV", bytes: new Uint8Array([9]) }] });
      const q = s.seen[0]!;
      expect(q.url).toBe(`${RELAY}/generativelanguage.googleapis.com/`
        + `v1beta/models/${GEMINI_REVIEW_MODEL}:generateContent`);
      expect(q.headers["user-agent"]).toBeTruthy();
      expect(q.headers["x-goog-api-key"]).toBeUndefined();
      const b = body(q);
      expect(b.system_instruction.parts[0].text)
        .toBe("You are the director.");
      const ps = b.contents[0].parts;
      expect(ps[0]).toEqual({ text: "Judge these." });
      expect(ps[1].inline_data.mime_type).toBe("image/jpeg");
      expect(ps[1].inline_data.data).toBe("AQID");
      expect(ps[2].inline_data.mime_type).toBe("audio/wav");
      expect(r).toMatchObject({ ok: true, text: "Ranked: r2.",
        inputTokens: 1000, outputTokens: 200, thoughtTokens: 300 });
    });
  it("prices input at 3 and output with thinking at 15 a million",
    async () => {
      const s = scripted(() => answer("ok"));
      const r: any = await geminiReview({ http: s.http, key: "" },
        { system: "s", task: "t" });
      expect(r.costUsd).toBeCloseTo(1000 * 3e-6 + 500 * 15e-6, 9);
    });
  it("uses the model of org/runtime.json (4mk)", () => {
    const j = JSON.parse(readFileSync(path.join(__dirname, "..", "..",
      "..", "org", "runtime.json"), "utf8"));
    expect(GEMINI_REVIEW_MODEL).toBe(j.models["creative-director"]);
  });
  it("sends the key in one header when there is no relay", async () => {
    const s = scripted(() => answer("ok"));
    await geminiReview({ http: s.http, key: "K-1" },
      { system: "s", task: "t" });
    expect(s.seen[0]!.url.startsWith("https://generativelanguage."))
      .toBe(true);
    expect(s.seen[0]!.headers["x-goog-api-key"]).toBe("K-1");
  });
  it("refuses empty task, unknown file type and empty file",
    async () => {
      const s = scripted(() => answer("ok"));
      const c = { http: s.http, key: "" };
      const f = (files: any[], task = "t") =>
        geminiReview(c, { system: "s", task, files });
      expect(await f([], "  ")).toMatchObject({ ok: false });
      expect(await f([{ name: "a.gif", bytes: PIC.bytes }]))
        .toMatchObject({ ok: false, message: expect.stringContaining(
          "a.gif") });
      expect(await f([{ name: "a.png", bytes: new Uint8Array() }]))
        .toMatchObject({ ok: false });
      expect(s.seen).toHaveLength(0);
    });
  it("refuses files over the 20 MB request limit, sending nothing",
    async () => {
      const s = scripted(() => answer("ok"));
      const big = { name: "v.mp4", bytes: new Uint8Array(16 * 1024 * 1024) };
      const r: any = await geminiReview({ http: s.http, key: "" },
        { system: "s", task: "t", files: [big] });
      expect(r.ok).toBe(false);
      expect(r.message).toContain("20 MB");
      expect(s.seen).toHaveLength(0);
    });
  it("reports an HTTP error, a refused key and a lost call",
    async () => {
      const bad = scripted(() => json(429, { error: { code: 429,
        message: "quota" } }));
      expect(await geminiReview({ http: bad.http, key: "" },
        { system: "s", task: "t" })).toMatchObject({ ok: false,
        message: expect.stringContaining("HTTP 429") });
      const no = scripted(() => json(403, {}));
      expect(await geminiReview({ http: no.http, key: "" },
        { system: "s", task: "t" })).toMatchObject({ ok: false,
        code: "not-connected" });
      const gone = async () => { throw new Error("reset"); };
      expect(await geminiReview({ http: gone, key: "" },
        { system: "s", task: "t" })).toMatchObject({ ok: false,
        chargeUnknown: true });
    });
  it("refuses an answer with no text or no token counts", async () => {
    const empty = scripted(() => json(200, { candidates: [{ content: {
      parts: [{ text: " " }] }, finishReason: "SAFETY" }],
    usageMetadata: { promptTokenCount: 5 } }));
    expect(await geminiReview({ http: empty.http, key: "" },
      { system: "s", task: "t" })).toMatchObject({ ok: false,
      message: expect.stringContaining("SAFETY") });
    const none = scripted(() => answer("ok", {} as any));
    expect(await geminiReview({ http: none.http, key: "" },
      { system: "s", task: "t" })).toMatchObject({ ok: false });
    const junk = scripted(() => ({ status: 200, headers: {},
      body: enc("<html>") }));
    expect(await geminiReview({ http: junk.http, key: "" },
      { system: "s", task: "t" })).toMatchObject({ ok: false });
  });
  it("knows the seven file types", () => {
    for (const n of ["a.jpg", "a.jpeg", "a.png", "a.webp", "a.mp4",
      "a.wav", "a.mp3"]) expect(reviewMime(n)).not.toBeNull();
    expect(reviewMime("a.pdf")).toBeNull();
    expect(reviewMime("noext")).toBeNull();
  });
});

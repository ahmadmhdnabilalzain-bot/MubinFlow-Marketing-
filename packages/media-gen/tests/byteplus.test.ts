// The BytePlus adapters against a scripted stand-in. No live call.
import { describe, expect, it } from "vitest";
import { estimateSeedream, makeSeedream } from "../src/byteplus-image";
import { estimateSeedance, makeSeedance } from "../src/byteplus-film";
import { openByteplusKey } from "../src/byteplus-common";
import { BYTEPLUS_PRICES } from "../src/prices-byteplus";
import { b64, json, MP4, PNG, rig, scripted } from "./kit";
import type { ByteplusCall } from "../src/byteplus-common";

const KEY = "test-key-0001";
const call = (http: ByteplusCall["http"], timeoutMs = 20_000):
ByteplusCall => ({ key: KEY, http, timeoutMs, sleep: async () => {} });
const pic = (o: object = {}) => ({ model: "dola-seedream-5-5-261028",
  prompt: "a loaf on a counter", size: "2K", budgetMicros: 100_000, ...o });
const answer = (o: object = {}) => json(200, { model: "m", created: 1,
  data: [{ b64_json: b64(PNG), size: "2048x2048", output_format: "png" }],
  usage: { generated_images: 1, output_tokens: 16384 }, ...o });

describe("a picture from BytePlus Seedream", () => {
  it("prices a tier from the table, with reference pictures", () => {
    expect(estimateSeedream(pic())).toEqual({ ok: true, estimate: 35_000 });
    expect(estimateSeedream(pic({ size: "1K" }))).toEqual(
      { ok: true, estimate: 20_000 });
    const refs = [{ mime: "image/png", data: "AA" }];
    expect(estimateSeedream(pic({ references: refs }))).toEqual(
      { ok: true, estimate: 43_000 });
    expect(estimateSeedream(pic({ model: "seedream-4-5-251128",
      size: "2K" }))).toEqual({ ok: true, estimate: 40_000 });
  });
  it("refuses sizes and counts the page does not allow", () => {
    const no = (o: object) => estimateSeedream(pic(o)) as any;
    expect(no({ size: "512x512" }).message).toContain("921,600");
    expect(no({ size: "3K" }).message).toContain("1K, 1.5K, 2K");
    expect(no({ model: "seedream-4-5-251128", size: "2048x2048" })
      .message).toContain("size tier");
    expect(no({ references: Array(11).fill(
      { mime: "image/png", data: "AA" }) }).message).toContain("10");
    expect(no({ references: [{ mime: "image/svg", data: "A" }] })
      .message).toContain("jpeg, png");
    expect(no({ prompt: "" }).ok).toBe(false);
    expect(no({ budgetMicros: 0 }).ok).toBe(false);
  });
  it("sends one call, key in the header only, and costs by usage",
    async () => {
      const s = scripted(() => answer());
      const g: any = await makeSeedream(call(s.http), pic());
      expect(s.seen).toHaveLength(1);
      expect(s.seen[0]!.url).toBe(
        "https://ark.ap-southeast.bytepluses.com/api/v3/images/generations");
      expect(s.seen[0]!.headers.authorization).toBe(`Bearer ${KEY}`);
      const body = JSON.parse(s.seen[0]!.body!);
      expect(body).toEqual({ model: "dola-seedream-5-5-261028",
        prompt: "a loaf on a counter", size: "2K",
        response_format: "b64_json", watermark: false,
        output_format: "png" });
      expect(JSON.stringify(body)).not.toContain(KEY);
      expect(g).toMatchObject({ ok: true, made: { extension: "png",
        cost: 35_000, costBasis: "usage" } });
      expect(g.made.mark).toBeUndefined();
    });
  it("names the mark when it is asked for", async () => {
    const s = scripted(() => answer());
    const g: any = await makeSeedream(call(s.http), pic(
      { watermark: true }));
    expect(g.made.mark).toContain("AI-generated");
  });
  it("refuses over budget before any call", async () => {
    const s = scripted(() => answer());
    const g: any = await makeSeedream(call(s.http),
      pic({ budgetMicros: 1000 }));
    expect(g).toMatchObject({ ok: false, code: "invalid-input" });
    expect(s.seen).toHaveLength(0);
  });
  it("gives the provider's words when no picture is made", async () => {
    const g: any = await makeSeedream(call(scripted(() => json(200,
      { data: [{ error: { code: "OutputImageSensitiveContentDetected",
        message: "blocked" } }] })).http), pic());
    expect(g).toMatchObject({ ok: false, code: "render-refused" });
    expect(g.message).toContain("OutputImageSensitiveContentDetected");
    expect(g.charged).toBeUndefined();
  });
  it("says the key was not taken, and when no answer came", async () => {
    const a: any = await makeSeedream(call(scripted(() =>
      json(401, { error: { code: "AuthenticationError" } })).http), pic());
    expect(a).toMatchObject({ ok: false, code: "not-connected" });
    const b: any = await makeSeedream(call(async () => {
      throw new Error("t");
    }), pic());
    expect(b.chargeUnknown).toBe(true);
    const c: any = await makeSeedream(call(scripted(() =>
      json(400, { error: { code: "InvalidParameter",
        message: `bad ${KEY}` } })).http), pic());
    expect(c.message).not.toContain(KEY);
  });
  it("opens the key through the secrets port", async () => {
    const r: any = await rig();
    const k = await openByteplusKey({ ...r.keys, slots: {} });
    expect(k).toMatchObject({ ok: false });
    expect((k as any).message).toContain("byteplus is not connected");
  });
});

const film = (o: object = {}) => ({ model: "dreamina-seedance-2-5-260628",
  prompt: "a baker lifts a tray", resolution: "720p", ratio: "16:9",
  seconds: 5, budgetMicros: 5_000_000, ...o });
const made = (status: string, o: object = {}) => json(200, { id: "cgt-1",
  status, ...o });

describe("a film from BytePlus Seedance", () => {
  it("prices tokens at the table's rate, rounded up", () => {
    // 5 s x 24 x 1280 x 720 / 1024 = 108,000 tokens at 10.7.
    expect(estimateSeedance(film())).toEqual(
      { ok: true, estimate: 1_155_600 });
    expect(estimateSeedance(film({ model:
      "dreamina-seedance-2-5-flash-261115" }))).toEqual(
      { ok: true, estimate: 756_000 });
    expect(BYTEPLUS_PRICES.readAt).toBe("2026-12-11");
  });
  it("refuses what the page does not allow", () => {
    const no = (o: object) => estimateSeedance(film(o)) as any;
    expect(no({ seconds: 3 }).message).toContain("4 to 30");
    expect(no({ model: "dreamina-seedance-2-0-260128", seconds: 20 })
      .message).toContain("4 to 15");
    expect(no({ model: "dreamina-seedance-2-5-flash-261115",
      resolution: "1080p" }).message).toContain("480p, 720p");
    expect(no({ ratio: "adaptive" }).message).toContain("first frame");
    expect(no({ firstFrame: { mime: "image/png", data: "A" } }).message)
      .toContain("adaptive only");
    expect(no({ seconds: 4.5 }).ok).toBe(false);
    expect(no({ lastFrame: { mime: "image/png", data: "A" } }).message)
      .toContain("first frame");
  });
  it("creates one task, reads it, fetches the film without the key",
    async () => {
      const s = scripted(
        (r) => r.method === "POST" ? made("queued") : undefined,
        (r) => r.url.endsWith("/tasks/cgt-1") ? made("succeeded", {
          content: { video_url: "https://files.example/f.mp4" },
          usage: { completion_tokens: 100_000 } }) : undefined,
        (r) => r.url === "https://files.example/f.mp4" ? {
          status: 200, headers: {}, body: MP4 } : undefined);
      const g: any = await makeSeedance(call(s.http), film());
      expect(s.seen.map((x) => x.method)).toEqual(["POST", "GET", "GET"]);
      expect(s.seen[0]!.url).toBe("https://ark.ap-southeast.bytepluses.com"
        + "/api/v3/contents/generations/tasks");
      expect(JSON.parse(s.seen[0]!.body!)).toEqual({
        model: "dreamina-seedance-2-5-260628", resolution: "720p",
        ratio: "16:9", duration: 5, generate_audio: true,
        watermark: false, content: [{ type: "text",
          text: "a baker lifts a tray" }] });
      expect(s.seen[2]!.headers.authorization).toBeUndefined();
      expect(g).toMatchObject({ ok: true, made: { cost: 1_070_000,
        costBasis: "usage", providerRequestId: "cgt-1" } });
      expect(g.made.bytes).toEqual(MP4);
    });
  it("sends a first frame as adaptive with its role", async () => {
    const s = scripted((r) => r.method === "POST" ? made("queued")
      : made("failed", { error: { code: "Moderated",
        message: "blocked" } }));
    const g: any = await makeSeedance(call(s.http), film({
      ratio: "adaptive", firstFrame: { mime: "image/png", data: "AA" } }));
    const b = JSON.parse(s.seen[0]!.body!);
    expect(b.ratio).toBe("adaptive");
    expect(b.content[1]).toEqual({ type: "image_url", role: "first_frame",
      image_url: { url: "data:image/png;base64,AA" } });
    expect(g.message).toContain("Moderated");
    expect(g.charged).toBeUndefined();
  });
  it("never creates twice; a slow task is a charge unknown", async () => {
    const s = scripted((r) => r.method === "POST" ? made("queued")
      : made("running"));
    const g: any = await makeSeedance(call(s.http, 10_000), film());
    expect(s.seen.filter((x) => x.method === "POST")).toHaveLength(1);
    expect(g.chargeUnknown).toBe(true);
    expect(g.message).toContain("cgt-1");
  });
  it("refuses over budget and a refused key without a task", async () => {
    const s = scripted(() => made("queued"));
    const a: any = await makeSeedance(call(s.http),
      film({ budgetMicros: 1000 }));
    expect(a.code).toBe("invalid-input");
    expect(s.seen).toHaveLength(0);
    const b: any = await makeSeedance(call(scripted(() => json(403,
      { error: { code: "x" } })).http), film());
    expect(b.code).toBe("not-connected");
  });
});

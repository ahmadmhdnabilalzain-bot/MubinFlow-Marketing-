// The Google adapters against a scripted stand-in: the request that
// goes out, the cost from reported usage, and what a refusal looks
// like. No call is made to Google.
import { describe, expect, it } from "vitest";
import {
  b64, CLIENT, dec, imageAnswer, json, MP4, PNG, request, rig, scripted,
  sheet,
} from "./kit";

const body = (r: { body?: string }) => JSON.parse(r.body ?? "{}");

describe("a picture from Nano Banana 2.1", () => {
  it("estimates the top of the range from the table, rounded up",
    async () => {
      const r = await rig();
      const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
      const e: any = await r.media.estimate(CLIENT,
        request("image", { requestSheet: ref }));
      // 1120 image tokens at 30, 2000 text allowance at 7.5, 6 input
      // characters at 1.5: 33600 + 15000 + 9.
      expect(e).toEqual({ ok: true, estimate: 48_609 });
    });
  it("sends one call: key in a header, store off, nothing else of ours",
    async () => {
      const s = scripted(() => imageAnswer());
      const r = await rig({ http: s.http });
      const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
      const g: any = await r.media.generate(CLIENT,
        request("image", { requestSheet: ref }));
      expect(g.ok).toBe(true);
      expect(s.seen).toHaveLength(1);
      const [c] = s.seen;
      expect(c!.url).toBe(
        "https://generativelanguage.googleapis.com/v1beta/interactions");
      expect(c!.headers["x-goog-api-key"]).toBe(r.key.google);
      expect(body(c!)).toEqual({ model: "gemini-nano-banana-2.1",
        input: [{ type: "text", text: "a loaf" }],
        response_format: { type: "image", aspect_ratio: "1:1",
          image_size: "1K" },
        generation_config: { thinking_level: "minimal" },
        store: false, stream: false, background: false });
      const sent = JSON.stringify(c);
      expect(sent.split(r.key.google)).toHaveLength(2);
      expect(sent).not.toContain(CLIENT);
      expect(sent).not.toContain(ref);
    });
  it("costs the usage Google reports, at the table's rates", async () => {
    const r = await rig({ http: scripted(() => imageAnswer()).http });
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    const g: any = await r.media.generate(CLIENT,
      request("image", { requestSheet: ref }));
    // 20 in at 1.5; 1120 image at 30; 10 text and 30 thinking at 7.5.
    expect(g).toMatchObject({ actualCost: 30 + 33_600 + 75 + 225,
      costBasis: "usage" });
  });
  it("says 'by table' when the answer carries no usage", async () => {
    const r = await rig({ http: scripted(() => imageAnswer(null)).http });
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    const g: any = await r.media.generate(CLIENT,
      request("image", { requestSheet: ref }));
    expect(g).toMatchObject({ actualCost: 48_609, costBasis: "by table" });
  });
  it("picks the ratio and the smallest size that holds the ask",
    async () => {
      const s = scripted(() => imageAnswer());
      const r = await rig({ http: s.http });
      const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
      await r.media.generate(CLIENT, request("image", { requestSheet: ref,
        asked: { width: 1080, height: 1350, format: "jpg" } }));
      expect(body(s.seen[0]!).response_format).toEqual({ type: "image",
        aspect_ratio: "4:5", image_size: "2K", mime_type: "image/jpeg" });
    });
  it("refuses a size no listed ratio holds, before any call", async () => {
    const s = scripted(() => imageAnswer());
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    const g: any = await r.media.generate(CLIENT, request("image",
      { requestSheet: ref, asked: { width: 1000, height: 777,
        format: "png" } }));
    expect(g).toMatchObject({ ok: false, code: "invalid-input" });
    expect(s.seen).toHaveLength(0);
  });
  it("makes 4K only when the client's brief asks for it", async () => {
    const s = scripted(() => imageAnswer());
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    const asked = { width: 3840, height: 2160, format: "png" as const };
    const no: any = await r.media.generate(CLIENT, request("image",
      { requestSheet: ref, asked }));
    expect(no).toMatchObject({ ok: false, code: "invalid-input" });
    expect(no.message).toContain("brief asks for it in writing");
    expect(s.seen).toHaveLength(0);
    await r.media.generate(CLIENT, request("image",
      { requestSheet: ref, asked, fourK: true }));
    expect(body(s.seen[0]!).response_format.image_size).toBe("4K");
  });
  it("returns Google's own words for a blocked prompt, as data",
    async () => {
      const s = scripted(() => json(400, { error: { code: "image_safety",
        message: "the prompt was blocked" } }));
      const r = await rig({ http: s.http });
      const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
      const g: any = await r.media.generate(CLIENT,
        request("image", { requestSheet: ref }));
      expect(g).toMatchObject({ ok: false, code: "render-refused" });
      expect(g.message).toContain("image_safety: the prompt was blocked");
      expect(s.seen).toHaveLength(1);
    });
  it("records a charge when Google bills and returns no picture",
    async () => {
      const s = scripted(() => json(200, { id: "v1_x", status: "failed",
        errors: [{ code: "no_image", message: "no picture made" }],
        usage: { total_input_tokens: 10, total_output_tokens: 0 } }));
      const r = await rig({ http: s.http });
      const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
      const g: any = await r.media.generate(CLIENT,
        request("image", { requestSheet: ref }));
      expect(g).toMatchObject({ ok: false, code: "render-refused",
        charged: { cost: 15, costBasis: "usage" } });
      expect(s.seen).toHaveLength(1);
    });
});

describe("a film from Omni 1.2 Flash", () => {
  const film = (over: object = {}) => json(200, { id: "v1_f",
    status: "completed", steps: [{ type: "model_output", content: [
      { type: "video", mime_type: "video/mp4", data: b64(MP4) }] }],
    usage: { total_input_tokens: 40, total_output_tokens: 28_960,
      output_tokens_by_modality: [{ modality: "video", tokens: 28_960 }] },
    ...over });
  it("asks for the ratio, size and whole seconds, inline", async () => {
    const s = scripted(() => film());
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "video", prompt: "steam rising" });
    const g: any = await r.media.generate(CLIENT,
      request("video", { requestSheet: ref }));
    expect(body(s.seen[0]!)).toEqual({ model: "gemini-omni-1.2-flash",
      input: [{ type: "text", text: "steam rising" }],
      response_format: { type: "video", aspect_ratio: "9:16",
        resolution: "720p", duration: "5s" },
      store: false, stream: false, background: false });
    // 40 in at 1.5 and 28960 video tokens at 12.
    expect(g).toMatchObject({ ok: true, actualCost: 60 + 347_520,
      costBasis: "usage", mark: expect.stringContaining("SynthID") });
  });
  it("estimates seconds times the tokens a second, rounded up",
    async () => {
      const r = await rig();
      const ref = await sheet(r, { kind: "video", prompt: "steam rising" });
      const e: any = await r.media.estimate(CLIENT,
        request("video", { requestSheet: ref }));
      // 5 s x 5792 x 12 = 347520; text 2000 x 9 = 18000; input 12 x 1.5.
      expect(e).toEqual({ ok: true, estimate: 365_538 });
    });
  it("refuses over 15 seconds, under 3 and above 720p inline",
    async () => {
      const r = await rig();
      const ref = await sheet(r, { kind: "video", prompt: "x" });
      const ask = (a: object) => r.media.estimate(CLIENT,
        request("video", { requestSheet: ref, asked: a as any }));
      const ok = { width: 720, height: 1280, format: "mp4" };
      for (const a of [{ ...ok, lengthSeconds: 16 },
        { ...ok, lengthSeconds: 2 },
        { width: 1080, height: 1920, format: "mp4", lengthSeconds: 5 }]) {
        expect(await ask(a)).toMatchObject({ ok: false,
          code: "invalid-input" });
      }
    });
  it("refuses 4K film unless the client's brief asks for it", async () => {
    const r = await rig();
    const ref = await sheet(r, { kind: "video", prompt: "x" });
    const asked = { width: 2160, height: 3840, format: "mp4" as const,
      lengthSeconds: 5 };
    const no: any = await r.media.estimate(CLIENT, request("video",
      { requestSheet: ref, asked }));
    expect(no.message).toContain("brief asks for it in writing");
    const yes: any = await r.media.estimate(CLIENT, request("video",
      { requestSheet: ref, asked, fourK: true }));
    expect(yes.message ?? "").not.toContain("brief asks for it");
  });
  it("waits for a film by address: store on, poll to ACTIVE, download",
    async () => {
      let polls = 0;
      const s = scripted((q) => q.method === "POST" ? film({ steps: [
        { type: "model_output", content: [{ type: "video",
          mime_type: "video/mp4", uri: "https://generativelanguage."
            + "googleapis.com/v1beta/files/abc-123:download?alt=media" }] }],
      }) : undefined, (q) => q.url.endsWith("/files/abc-123")
        ? json(200, { state: ++polls < 3 ? "PROCESSING" : "ACTIVE" })
        : undefined, (q) => q.url.includes(":download")
        ? { status: 200, headers: {}, body: MP4 } : undefined);
      const waits: number[] = [];
      const r = await rig({ http: s.http, filmDelivery: "uri",
        sleep: async (ms) => { waits.push(ms); } });
      const ref = await sheet(r, { kind: "video", prompt: "steam rising" });
      const g: any = await r.media.generate(CLIENT, request("video",
        { requestSheet: ref, asked: { width: 1080, height: 1920,
          lengthSeconds: 5, format: "mp4" } }));
      expect(g.ok).toBe(true);
      expect(body(s.seen[0]!)).toMatchObject({ store: true,
        response_format: { delivery: "uri", resolution: "1080p" } });
      expect(waits).toEqual([5000, 5000]);
      expect(s.seen.filter((x) => x.method === "POST")).toHaveLength(1);
      expect(dec((await r.files.read(CLIENT, g.result) as any).bytes)
        .length).toBe(MP4.length);
    });
  it("sends reference pictures only as bytes, up to six", async () => {
    const s = scripted(() => film());
    const r = await rig({ http: s.http, mayLeave: async () => true });
    const pic: any = await r.files.put(CLIENT, { purpose: "logo",
      bytes: PNG, extension: "png" });
    const mk = async (n: number) => sheet(r, { kind: "video", prompt: "x",
      references: Array.from({ length: n }, () => ({ file: pic.ref })) });
    const ok: any = await r.media.generate(CLIENT,
      request("video", { requestSheet: await mk(2) }));
    expect(ok.ok).toBe(true);
    expect(body(s.seen[0]!).input[0]).toEqual({ type: "image",
      mime_type: "image/png", data: b64(PNG) });
    expect(JSON.stringify(s.seen[0])).not.toContain(pic.ref);
    const many = await r.media.estimate(CLIENT,
      request("video", { requestSheet: await mk(7) }));
    expect(many).toMatchObject({ ok: false, code: "invalid-input" });
  });
});

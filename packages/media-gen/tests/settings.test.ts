// The host's model setting: each kind and purpose names its provider
// and model; the record says who chose and what the provider reported.
// A setting can only name a model on org/gen-models.json (4pa, 4pc).
import { describe, expect, it } from "vitest";
import {
  CLIENT, dec, imageAnswer, json, MP4, request, rig, scripted, sheet,
} from "./kit";

const API = "https://api.higgsfield.ai";
const RATES = "USD per second by resolution: 480p $0.05; 720p $0.10; "
  + "1080p $0.20.";
const record = async (r: any, ref: string) => JSON.parse(dec(
  (await r.files.read(CLIENT, ref)).bytes));
const film = () => scripted(
  (q) => q.url.startsWith(`${API}/estimate/`) ? json(200,
    { pricing_description: RATES }) : undefined,
  (q) => q.method === "POST" ? json(200, { status: "queued",
    request_id: "r-1", status_url: `${API}/requests/r-1/status`,
    cancel_url: `${API}/requests/r-1/cancel` }) : undefined,
  (q) => q.url.endsWith("/status") ? json(200, { status: "completed",
    request_id: "r-1", video: { url: "https://cdn.example.com/v.mp4" } })
    : undefined,
  (q) => q.url === "https://cdn.example.com/v.mp4" ? { status: 200,
    headers: {}, body: MP4 } : undefined);

describe("the model is a setting, not fixed in an adapter", () => {
  it("sends a video to the model set for its purpose, whatever the "
    + "request names", async () => {
    const s = film();
    const r = await rig({ http: s.http, models: { video: {
      draft: { provider: "higgsfield", model: "happy_wan" } } } });
    const draft = await sheet(r, { kind: "video", prompt: "a", purpose:
      "draft" });
    const g: any = await r.media.generate(CLIENT, request("video",
      { requestSheet: draft, provider: "google",
        model: "gemini-omni-1.2-flash" }));
    expect(g.ok).toBe(true);
    expect(new URL(s.seen[1]!.url).host).toBe("api.higgsfield.ai");
    expect(await record(r, g.provenance)).toMatchObject({
      provider: "higgsfield", chosenBy: "setting", purpose: "draft" });
  });
  it("refuses a setting that names a model off the list", async () => {
    for (const set of [
      { image: { finished: { provider: "openai",
        model: "gpt-image-2.6-sunburst" } } },
      { image: { finished: { provider: "google",
        model: "gemini-nano-banana-2.1" } } },
      { video: { finished: { provider: "higgsfield",
        model: "bytedance/seedance-2.0/text-to-video" } } }]) {
      const r = await rig({ models: set as any });
      const kind = Object.keys(set)[0] as "image" | "video";
      const ref = await sheet(r, { kind, prompt: "a" });
      const e: any = await r.media.estimate(CLIENT,
        request(kind, { requestSheet: ref }));
      expect(e.ok, JSON.stringify(set)).toBe(false);
    }
  });
  it("treats a sheet with no purpose as finished", async () => {
    const r = await rig({ models: { image: { finished: {
      provider: "google", model: "gemini-nano-banana-3" } } } });
    const ref = await sheet(r, { kind: "image", prompt: "ab" });
    const e: any = await r.media.estimate(CLIENT,
      request("image", { requestSheet: ref }));
    expect(e.ok).toBe(true);
  });
  it("uses the request's own choice where no setting names a model",
    async () => {
      const s = scripted(() => imageAnswer());
      const r = await rig({ http: s.http, models: {} });
      const ref = await sheet(r, { kind: "image", prompt: "a" });
      const g: any = await r.media.generate(CLIENT,
        request("image", { requestSheet: ref }));
      expect((await record(r, g.provenance)).chosenBy).toBe("request");
    });
  it("refuses a setting that names a provider with no adapter",
    async () => {
      const r = await rig({ models: { image: { finished: {
        provider: "nobody" as any, model: "m" } } } });
      const ref = await sheet(r, { kind: "image", prompt: "a" });
      const e: any = await r.media.estimate(CLIENT,
        request("image", { requestSheet: ref }));
      expect(e.ok).toBe(false);
    });
  it("refuses the v4 Turbo voice while its limit is not found",
    async () => {
      const r = await rig({ models: { voice: { finished: {
        provider: "elevenlabs", model: "eleven_v4_turbo" } } } });
      const ref = await sheet(r, { kind: "voice", prompt: "hi", voice: {
        id: "voice-abc12345", language: "en" } });
      const e: any = await r.media.estimate(CLIENT,
        request("voice", { requestSheet: ref }));
      expect(e).toMatchObject({ ok: false, code: "invalid-input" });
      expect(e.message).toContain("not found");
    });
});

// The host's model setting: each kind and purpose names its provider
// and model; the record says who chose and what the provider reported.
// A setting can only name a model on org/gen-models.json (4pa, 4pc).
import { beforeAll, describe, expect, it } from "vitest";
import {
  CLIENT, dec, falQueue, request, rig, scripted, sheet, still,
} from "./kit";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";

// these fakes make with the gate open; its rules: make-gate.test.ts
beforeAll(() => injectGate(openGate()));

const record = async (r: any, ref: string) => JSON.parse(dec(
  (await r.files.read(CLIENT, ref)).bytes));
const film = () => falQueue("video");

describe("the model is a setting, not fixed in an adapter", () => {
  it("sends a video to the model set for its purpose, whatever the "
    + "request names", async () => {
    const s = film();
    const r = await rig({
      mayLeave: async () => true, http: s.http, models: { video: {
      draft: { provider: "fal", model: "happy_wan" } } } });
    const draft = await sheet(r, { kind: "video", prompt: "a", purpose:
      "draft", references: await still(r) });
    const g: any = await r.media.generate(CLIENT, request("video",
      { requestSheet: draft, provider: "fal",
        model: "happy_wan" }));
    expect(g.ok).toBe(true);
    expect(new URL(s.seen[0]!.url).host).toBe("queue.fal.run");
    expect(await record(r, g.provenance)).toMatchObject({
      provider: "fal", chosenBy: "setting", purpose: "draft" });
  });
  it("refuses a setting that names a model off the list", async () => {
    for (const set of [
      { image: { finished: { provider: "openai",
        model: "gpt-image-2.6-sunburst" } } },
      { image: { finished: { provider: "google",
        model: "gemini-nano-banana-2.1" } } },
      { video: { finished: { provider: "higgsfield",
        model: "bytedance/seedance-2.0/text-to-video" } } }]) {
      const r = await rig({ mayLeave: async () => true, models: set as any });
      const kind = Object.keys(set)[0] as "image" | "video";
      const ref = await sheet(r, { kind, prompt: "a" });
      const e: any = await r.media.estimate(CLIENT,
        request(kind, { requestSheet: ref }));
      expect(e.ok, JSON.stringify(set)).toBe(false);
    }
  });
  it("treats a sheet with no purpose as finished", async () => {
    const r = await rig({
      mayLeave: async () => true, models: { image: { finished: {
      provider: "fal", model: "nano_banana_3" } } } });
    const ref = await sheet(r, { kind: "image", prompt: "ab" });
    const e: any = await r.media.estimate(CLIENT,
      request("image", { requestSheet: ref }));
    expect(e.ok).toBe(true);
  });
  it("uses the request's own choice where no setting names a model",
    async () => {
      const s = falQueue();
      const r = await rig({
        mayLeave: async () => true, http: s.http, models: {} });
      const ref = await sheet(r, { kind: "image", prompt: "a" });
      const g: any = await r.media.generate(CLIENT,
        request("image", { requestSheet: ref }));
      expect((await record(r, g.provenance)).chosenBy).toBe("request");
    });
  it("refuses a setting that names a provider with no adapter",
    async () => {
      const r = await rig({
        mayLeave: async () => true, models: { image: { finished: {
        provider: "nobody" as any, model: "m" } } } });
      const ref = await sheet(r, { kind: "image", prompt: "a" });
      const e: any = await r.media.estimate(CLIENT,
        request("image", { requestSheet: ref }));
      expect(e.ok).toBe(false);
    });
  it("refuses the v4 Turbo voice while its limit is not found",
    async () => {
      const r = await rig({
        mayLeave: async () => true, models: { voice: { finished: {
        provider: "elevenlabs", model: "eleven_v4_turbo" } } } });
      const ref = await sheet(r, { kind: "voice", prompt: "hi", voice: {
        id: "voice-abc12345", language: "en" } });
      const e: any = await r.media.estimate(CLIENT,
        request("voice", { requestSheet: ref }));
      expect(e).toMatchObject({ ok: false, code: "invalid-input" });
      expect(e.message).toContain("not found");
    });
});

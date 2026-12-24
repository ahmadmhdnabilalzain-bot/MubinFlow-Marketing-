// Which of the two video models makes a clip (LEDGER 4pa, rule 5 of
// unit w-gen-models): Happy Wan for a start or end frame, 1080p or
// more than 30 s; Muse Video 2.0 for the rest.
import { beforeAll, describe, expect, it } from "vitest";
import { chooseVideo, VIDEO_RULE } from "../src";
import { CLIENT, falQueue, request, rig, sheet } from "./kit";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";

// these fakes make with the gate open; its rules: make-gate.test.ts
beforeAll(() => injectGate(openGate()));

describe("the rule, as data", () => {
  it("has a reason and a dated source on each row", () => {
    expect(VIDEO_RULE.map((r) => r.model)).toEqual(["happy_wan",
      "muse_video_2_0"]);
    for (const r of VIDEO_RULE) {
      expect(r.when.length).toBeGreaterThan(10);
      expect(r.source.readOn).toBe("2026-12-18");
    }
  });
  it("never chooses by price (LEDGER 5at: from kept results)", () => {
    for (const r of VIDEO_RULE) expect(r.when).not.toMatch(/cheap/i);
    const c: any = chooseVideo({ seconds: 5, roles: [] });
    expect(c.why).not.toMatch(/cheap/i);
    expect(c.why).toMatch(/kept result/);
  });
});

describe("choosing", () => {
  const pick = (n: Parameters<typeof chooseVideo>[0]) =>
    (chooseVideo(n) as { model: string }).model;
  it("takes the default, Muse, for a plain 5 s 9:16 clip", () => {
    expect(pick({ seconds: 5, width: 720, height: 1280, roles: [] }))
      .toBe("muse_video_2_0");
    expect(pick({ seconds: 30, width: 720, height: 1280,
      roles: ["subject"] })).toBe("muse_video_2_0");
  });
  it("takes Happy Wan for a start frame or an end frame", () => {
    expect(pick({ seconds: 5, roles: ["first-frame"] })).toBe("happy_wan");
    expect(pick({ seconds: 5, roles: ["last-frame"] })).toBe("happy_wan");
  });
  it("takes Happy Wan for 1080p, by the short edge", () => {
    expect(pick({ seconds: 5, width: 1080, height: 1920, roles: [] }))
      .toBe("happy_wan");
    expect(pick({ seconds: 5, width: 1920, height: 1080, roles: [] }))
      .toBe("happy_wan");
    expect(pick({ seconds: 5, width: 1280, height: 720, roles: [] }))
      .toBe("muse_video_2_0");
  });
  it("takes Happy Wan for more than 30 s, and Muse at exactly 30", () => {
    expect(pick({ seconds: 31, roles: [] })).toBe("happy_wan");
    expect(pick({ seconds: 30, roles: [] })).toBe("muse_video_2_0");
  });
  it("says why", () => {
    const c: any = chooseVideo({ seconds: 5, roles: ["first-frame"] });
    expect(c.why).toContain("start or end frame");
  });
});

describe("through the Media form", () => {
  const auto = (ref: string, o: object = {}) => request("video", {
    requestSheet: ref, provider: "fal", model: "auto", ...o });
  it("routes 'auto' to Muse and prices it on fal: USD 0.08 a second",
    async () => {
      const s = falQueue("video");
      const r = await rig({ http: s.http });
      const ref = await sheet(r, { kind: "video", prompt: "a baker" });
      const e: any = await r.media.estimate(CLIENT, auto(ref));
      expect(e).toEqual({ ok: true, estimate: 400_000 });
      expect(s.seen).toHaveLength(0);
      const g: any = await r.media.generate(CLIENT, auto(ref));
      expect(g.ok).toBe(true);
      expect(s.seen[0]!.url).toBe("https://queue.fal.run/meta/"
        + "muse-video-2/text-to-video");
    });
  it("routes 'auto' with a 1080p ask to Happy Wan and prices it",
    async () => {
      const r = await rig();
      const ref = await sheet(r, { kind: "video", prompt: "a baker" });
      const e: any = await r.media.estimate(CLIENT, auto(ref, { asked: {
        width: 1080, height: 1920, lengthSeconds: 5, format: "mp4" } }));
      // 5 s at USD 0.20 a second.
      expect(e).toEqual({ ok: true, estimate: 1_000_000 });
    });
  it("refuses a model off the list, however it is named", async () => {
    const r = await rig();
    const ref = await sheet(r, { kind: "video", prompt: "a baker" });
    for (const model of ["bytedance/seedance-2.5/text-to-video",
      "alibaba/happy-wan/prime/text-to-video", "kling-video/v4.0"]) {
      const e: any = await r.media.estimate(CLIENT, auto(ref, { model }));
      expect(e.ok).toBe(false);
      expect(e.message).toContain("not an allowed video model");
    }
  });
});

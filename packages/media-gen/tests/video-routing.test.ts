// Which of the two video models makes a clip (LEDGER 4pa, rule 5 of
// unit w-gen-models): Happy Wan for a start or end frame, 1080p or
// more than 30 s; Muse Video 2.0 for the rest.
import { beforeAll, describe, expect, it } from "vitest";
import { chooseVideo, VIDEO_RULE } from "../src";
import { CLIENT, falQueue, request, rig, sheet, still }
  from "./kit";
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
  // a 1080p ask never picks Happy Wan: the shot picks, the export resizes
  it("keeps Muse for a 1080p ask and says it is resized at export", () => {
    for (const [width, height] of [[1080, 1920], [1920, 1080]] as const) {
      const c: any = chooseVideo({ seconds: 5, width, height, roles: [] });
      expect(c.model).toBe("muse_video_2_0");
      expect(c.why).toMatch(/720p and resized to 1080p at the export/);
    }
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
  it("makes a 1080p ask on Muse at 720p", async () => {
    const s = falQueue("video");
    const r = await rig({ mayLeave: async () => true, http: s.http });
    const ref = await sheet(r, { kind: "video", prompt: "a baker",
      references: await still(r, "") });
    const g: any = await r.media.generate(CLIENT, auto(ref,
      { asked: { lengthSeconds: 5, width: 1080, height: 1920 } }));
    expect(g.ok).toBe(true);
    expect(s.seen[0]!.url).toContain("muse-video-2");
    expect(JSON.stringify(s.seen[0]!.body)).not.toMatch(/1080p/);
  });
  it("routes 'auto' to Muse and prices it on fal: USD 0.08 a second",
    async () => {
      const s = falQueue("video");
      const r = await rig({ mayLeave: async () => true, http: s.http });
      const ref = await sheet(r, { kind: "video", prompt: "a baker",
      references: await still(r, "") });
      const e: any = await r.media.estimate(CLIENT, auto(ref));
      expect(e).toEqual({ ok: true, estimate: 400_000 });
      expect(s.seen).toHaveLength(0);
      const g: any = await r.media.generate(CLIENT, auto(ref));
      expect(g.ok).toBe(true);
      expect(s.seen[0]!.url).toBe("https://queue.fal.run/meta/"
        + "muse-video-2/reference-to-video");
    });
  it("prices a 1080p ask as Muse at 720p", async () => {
    const r = await rig({ mayLeave: async () => true });
    const ref = await sheet(r, { kind: "video", prompt: "a baker",
      references: await still(r, "") });
    const e: any = await r.media.estimate(CLIENT, auto(ref, { asked: {
      width: 1080, height: 1920, lengthSeconds: 5, format: "mp4" } }));
    // 5 s at USD 0.08 a second.
    expect(e).toEqual({ ok: true, estimate: 400_000 });
  });
  it("refuses a model off the list, however it is named", async () => {
    const r = await rig({ mayLeave: async () => true });
    const ref = await sheet(r, { kind: "video", prompt: "a baker",
      references: await still(r, "") });
    for (const model of ["bytedance/seedance-2.5/text-to-video",
      "alibaba/happy-wan/prime/text-to-video", "kling-video/v4.0"]) {
      const e: any = await r.media.estimate(CLIENT, auto(ref, { model }));
      expect(e.ok).toBe(false);
      expect(e.message).toContain("not an allowed video model");
    }
  });
});

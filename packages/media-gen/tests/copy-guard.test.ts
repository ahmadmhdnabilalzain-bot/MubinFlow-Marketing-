// LEDGER 4pk: every film and picture prompt is held against the
// reference notes; a prompt that copies a note is refused before any
// price is read or any call is made, and a call with no check
// supplied is refused too.
import { describe, expect, it } from "vitest";
import type { MarketingMotionNote } from "@payroll/contract";
import { planFalOp, refuseCopied } from "../src";
import { CLIENT, falQueue, request, rig, sheet, still }
  from "./kit";

const COPIED = "the camera pushes slowly toward the glowing blue "
  + "dashboard while small cards slide in from the right edge "
  + "and settle with a soft ease out";
const note = (sha: string, text = COPIED): MarketingMotionNote => ({
  sha256: sha, measured: {}, timeline: [{ start: 0, end: 5, what: text,
    direction: "left to right", speed: "slow", easing: "ease out",
    smooth: true }], sections: {} });
const SECTIONS = ["look"];
const CHECK = { notes: [note("a".repeat(64))], sections: SECTIONS };
const FRESH = "a baker lifts a tray of warm date bread from the oven "
  + "while morning light crosses the counter and steam rises";

describe("refuseCopied", () => {
  it("passes a prompt written from scratch", () => {
    expect(refuseCopied([FRESH], CHECK)).toBeNull();
  });
  it("refuses a prompt copied from a note, naming the note", () => {
    const r = refuseCopied([`${COPIED} in a bakery`], CHECK);
    expect(r?.ok).toBe(false);
    expect(r?.message).toContain("LEDGER 4pk");
    expect(r?.message).toContain("aaaaaaaaaaaa");
  });
  it("lets a client's own film's note through", () => {
    expect(refuseCopied([COPIED], { ...CHECK, own: ["a".repeat(64)] }))
      .toBeNull();
  });
  it("refuses when no check is supplied at all", () => {
    const r = refuseCopied([FRESH], undefined);
    expect(r?.message).toContain("no reference-note check");
  });
});

describe("every prompt a call carries passes it", () => {
  it("a typed operation refuses a copied prompt, a copied system "
    + "prompt, and a missing check", () => {
    const IMG = "https://x.example/a.png";
    const base = { prompt: FRESH, image_url: IMG };
    const ok: any = planFalOp("muse_video_2_0", "image-to-video", base,
      { check: CHECK });
    expect(ok.ok).not.toBe(false);
    const a: any = planFalOp("muse_video_2_0", "image-to-video",
      { prompt: COPIED, image_url: IMG }, { check: CHECK });
    expect(a.ok).toBe(false);
    expect(a.message).toContain("4pk");
    const b: any = planFalOp("nano_banana_3", "generate",
      { prompt: FRESH, system_prompt: COPIED }, { check: CHECK });
    expect(b.ok).toBe(false);
    const c: any = planFalOp("muse_video_2_0", "image-to-video", base,
      { check: undefined as never });
    expect(c.ok).toBe(false);
  });
  it("the router refuses a copied sheet prompt in estimate and "
    + "generate, with no call, for a film and a picture", async () => {
    for (const [kind, model] of [["video", "muse_video_2_0"],
      ["video", "happy_wan"], ["image", "nano_banana_3"]] as const) {
      const s = falQueue(kind);
      const r = await rig({ http: s.http, mayLeave: async () => true,
        noteCheck: async () => CHECK });
      const ref = await sheet(r, { kind, prompt: COPIED });
      for (const f of [r.media.estimate, r.media.generate]) {
        const a: any = await f(CLIENT, request(kind, { requestSheet: ref,
          provider: "fal", model } as never));
        expect(a.ok, `${kind} ${model}`).toBe(false);
        expect(a.message).toContain("4pk");
      }
      expect(s.seen).toHaveLength(0);
    }
  });
  it("the router passes a fresh prompt, and refuses when the host "
    + "supplies no check", async () => {
    const s = falQueue("video");
    const r = await rig({ http: s.http, mayLeave: async () => true,
      noteCheck: async () => CHECK });
    const ref = await sheet(r, { kind: "video", prompt: FRESH,
      references: await still(r) });
    const e: any = await r.media.estimate(CLIENT, request("video", {
      requestSheet: ref, provider: "fal", model: "happy_wan" }));
    expect(e.ok).toBe(true);
    const none = await rig({ http: s.http, mayLeave: async () => true,
      noteCheck: async () => undefined });
    const ref2 = await sheet(none, { kind: "video", prompt: FRESH,
      references: await still(none) });
    const n: any = await none.media.estimate(CLIENT, request("video", {
      requestSheet: ref2, provider: "fal", model: "happy_wan" }));
    expect(n.ok).toBe(false);
    expect(n.message).toContain("no reference-note check");
  });
});

// A film is never made from words alone (the owner: a pro film is never
// generated from a prompt only). One planted case for each road.
import { describe, expect, it } from "vitest";
import type { ShotSpec } from "../../marketing/src/marketing";
import { createFirstShot, planFalOp } from "../src";
import { fromWordsOnly, WORDS_ONLY } from "../src/film-start";

const CK = { check: { notes: [], sections: [] }, uploads: [] };
const refused = { ok: false, message: expect.stringContaining(
  "never made from words alone") };
const spec = (kind: ShotSpec["kind"]): ShotSpec => ({ piece: "p1",
  asset: "a1", agent: "generation-specialist", service: "logo", kind,
  provider: "fal", model: "muse_video_2_0", size: "1080x1920",
  prompt: "A loaf on a wooden table, warm side light",
  references: [], confirmed: ["brief", "colours", "words", "sizes",
    "rights"] });

describe("no film from words alone", () => {
  it("refuses a typed operation: text-to-video, and a reference "
    + "film with no reference", () => {
    for (const model of ["muse_video_2_0", "happy_wan"]) {
      for (const fn of ["text-to-video", "reference-to-video"]) {
        expect(planFalOp(model, fn, { prompt: "a loaf" }, CK),
          `${model} ${fn}`).toMatchObject(refused);
      }
    }
  });
  it("passes a film that starts from a still", () => {
    expect(planFalOp("muse_video_2_0", "image-to-video", { prompt:
      "a slow push in", image_url: "https://x.example/a.png" }, CK))
      .not.toMatchObject({ ok: false });
  });
  it("refuses at the gate both kinds with nothing to start from",
    async () => {
      const g = createFirstShot({ gateOpen: () => true });
      for (const k of ["film-from-words", "film-from-still"] as const) {
        const a = await g.admit("demo-bakery", spec(k));
        expect((a as { missing: string[] }).missing, k)
          .toContain(WORDS_ONLY);
      }
    });
  it("reads an empty reference list as words alone", () => {
    expect(fromWordsOnly({ prompt: "x", reference_image_urls: [] }))
      .toBe(true);
  });
});

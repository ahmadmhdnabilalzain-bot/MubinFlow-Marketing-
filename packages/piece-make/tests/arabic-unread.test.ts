// Arabic that was drawn and could not be read back stops the delivery.
import { describe, expect, it } from "vitest";
import { makePiece } from "../src";
import { CAROUSEL, PICTURE, refs, seams, sheetOf, work } from "./kit";

const NET = "instagram.carousel-item";
const made = (spec: typeof CAROUSEL, name: string, over: object) =>
  makePiece(spec, sheetOf(spec, NET), refs(spec, work(name),
    { network: NET }, 1080, 1350), { ...seams(spec), ...over });

describe("Arabic that cannot be read back", () => {
  it("stops the delivery where no reader is installed", async () => {
    const { ocr: _ocr, ...none } = seams(CAROUSEL);
    const r = await makePiece(CAROUSEL, sheetOf(CAROUSEL, NET),
      refs(CAROUSEL, work("unread"), { network: NET }, 1080, 1350), none);
    expect(r).toMatchObject({ ok: false, stage: "text" });
    expect((r as { reason: string }).reason).toBe("Arabic text was drawn "
      + "and could not be read back: no reader is installed");
  });

  it("stops the delivery where the reader fails", async () => {
    const r = await made(CAROUSEL, "broke", { ocr: { words: async () => {
      throw new Error("no language data"); } } });
    expect(r).toMatchObject({ ok: false, stage: "text" });
    expect((r as { reason: string }).reason).toContain("no language data");
  });

  it("lets a piece with no Arabic through without a reader", async () => {
    const r = await made(PICTURE, "plain", { ocr: undefined });
    expect(r.ok).toBe(true);
  });
});

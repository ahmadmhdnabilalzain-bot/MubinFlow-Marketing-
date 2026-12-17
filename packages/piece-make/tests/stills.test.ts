import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { getProfile } from "@payroll/marketing-delivery-profiles";
import { localOcr, makePiece, ocrReady } from "../src";
import { probe } from "../src/ff";
import { recordedRefs } from "../src/recorded-gate";
import { readBand } from "../src/readback";
import { CAROUSEL, PICTURE, refs, seams, sheetOf, STORY, work }
  from "./kit";

const NET = "instagram.carousel-item";

describe("carousel and picture", () => {
  it("makes a carousel at the network's feed size, text laid", async () => {
    const dir = work("carousel");
    const s = { ...seams(CAROUSEL), ...(ocrReady()
      ? { ocr: localOcr } : {}) };
    const r = await makePiece(CAROUSEL, sheetOf(CAROUSEL, NET),
      refs(CAROUSEL, dir, { network: NET }, 1080, 1350), s);
    if (!r.ok) throw new Error(`${r.stage}: ${r.reason} ${r.fixes}`);
    expect(r.files).toHaveLength(3);
    const d = getProfile(NET)!.pixels!.deliver!;
    for (const f of r.files) {
      const p = await probe(f);
      expect([p.width, p.height]).toEqual([d.w, d.h]);
    }
    expect(r.sha256).toHaveLength(3);
    expect(r.spend.aedMicros).toBeLessThanOrEqual(r.spend.sheetAedMicros);
    expect(r.log.some((l) => l.note.includes("drawn by motion-html")))
      .toBe(true);
    if (ocrReady()) {
      expect(r.log.some((l) => l.step === "readback"
        && !l.note.includes("FAILED"))).toBe(true);
    }
  });

  it("makes a single picture and reads its words back", async () => {
    const dir = work("picture");
    const net = "instagram.feed-image";
    const s = { ...seams(PICTURE), ...(ocrReady()
      ? { ocr: localOcr } : {}) };
    const r = await makePiece(PICTURE, sheetOf(PICTURE, net),
      refs(PICTURE, dir, { network: net }, 1080, 1350), s);
    if (!r.ok) throw new Error(`${r.stage}: ${r.reason} ${r.fixes}`);
    expect(r.files).toHaveLength(1);
    expect(fs.existsSync(r.file)).toBe(true);
    expect(r.gate.pass).toBe(true);
    if (ocrReady()) {
      const got = await readBand(r.file, "en", localOcr, dir);
      expect(got.join(" ").toLowerCase()).toContain("shop");
    }
  });
});

describe("a story (4nm)", () => {
  it("is made as three 9:16 frames and gated on the pictures' bar",
    async () => {
      const dir = work("story");
      const net = "instagram.story-image";
      const s = { ...seams(STORY), ...(ocrReady()
        ? { ocr: localOcr } : {}) };
      const r = await makePiece(STORY, sheetOf(STORY, net),
        refs(STORY, dir, { network: net,
          comparison: recordedRefs("picture", 1080, 1920) }, 1080, 1920), s);
      if (!r.ok) throw new Error(`${r.stage}: ${r.reason} ${r.fixes}`);
      expect(r.files).toHaveLength(3);
      for (const f of r.files) {
        const p = await probe(f);
        expect([p.width, p.height]).toEqual([1080, 1920]);
      }
      expect(r.gate.kind).toBe("story");
    });
});

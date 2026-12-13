import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingEditFindBlender } from "@payroll/marketing-edit";
import { localOcr, makePiece, ocrReady } from "../src";
import { probe } from "../src/ff";
import { FAULTS, REEL, refs, SHORT, seams, sheetOf, work } from "./kit";

describe.skipIf(!marketingEditFindBlender())("the Blender route", () => {
  it("renders the Nursery Nook reel through Blender, for real",
    async () => {
      const dir = work("reel-blender");
      const s = { ...seams(REEL, { faults: FAULTS }), ...(ocrReady()
        ? { ocr: localOcr } : {}) };
      const r = await makePiece(REEL, sheetOf(REEL),
        refs(REEL, dir, { route: "blender" }), s);
      if (!r.ok) throw new Error(`${r.stage}: ${r.reason} ${r.fixes}`);
      expect(r.route).toBe("blender");
      const p = await probe(r.file);
      expect([p.width, p.height]).toEqual([1080, 1920]);
      const note = r.log.find((l) => l.step === "render")!.note;
      expect(note).toContain("blender-vse");
      fs.writeFileSync(`${dir}/report.txt`, `blender render ${r.renderMs}`
        + ` ms; ${note}\n${r.log.map((l) => l.note).join("\n")}`);
      if (ocrReady()) {
        expect(r.log.filter((l) => l.step === "readback")).not.toHaveLength(
          0);
      }
    });
});

describe("the FFmpeg fallback", () => {
  it("makes the film on FFmpeg when Blender cannot be found", async () => {
    const dir = work("reel-fallback");
    const r = await makePiece(SHORT, sheetOf(SHORT),
      refs(SHORT, dir, { route: "blender",
        blenderPython: "/nonexistent/bin/python" }), seams(SHORT));
    if (!r.ok) throw new Error(`${r.stage}: ${r.reason} ${r.fixes}`);
    expect(r.route).toBe("ffmpeg");
    expect(r.log.some((l) => l.step === "route"
      && l.note.includes("FFmpeg route"))).toBe(true);
  });
});

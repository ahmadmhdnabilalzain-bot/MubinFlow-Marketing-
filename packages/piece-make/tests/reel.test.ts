import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { measureLoudness } from "@payroll/marketing-audio-check";
import { getProfile } from "@payroll/marketing-delivery-profiles";
import { localOcr, makePiece, ocrReady } from "../src";
import { probe } from "../src/ff";
import { frameAt, readBand } from "../src/readback";
import { FAULTS, REEL, refs, seams, sheetOf, work } from "./kit";

describe("a reel, end to end on the FFmpeg route", () => {
  it("refuses faulty takes, keeps the right one, mixes and gates",
    async () => {
      const dir = work("reel-ffmpeg");
      const s = seams(REEL, { faults: FAULTS });
      const sheet = sheetOf(REEL);
      const r = await makePiece(REEL, sheet, refs(REEL, dir), { ...s,
        ...(ocrReady() ? { ocr: localOcr } : {}) });
      if (!r.ok) throw new Error(`${r.stage}: ${r.reason} ${r.fixes}`);
      const log = r.log.map((l) => l.note).join("\n");
      fs.writeFileSync(`${dir}/log.txt`, log);
      expect(log).toContain("nn-reel-1-s1 clip 1: kept take 4");
      expect(log).toContain("nn-reel-1-s2 clip 1: kept take");
      expect(r.gate.pass).toBe(true);
      expect(r.sha256[0]).toMatch(/^[0-9a-f]{64}$/);
      expect(fs.existsSync(r.file)).toBe(true);
      const p = await probe(r.file);
      expect([p.width, p.height]).toEqual([1080, 1920]);
      expect(log).toContain("wrong frame size");
      expect(log).toContain("too short");
      expect(log).toContain("blurred");
      expect(log).toContain("frozen");
      const l = await measureLoudness(r.file);
      const t = getProfile("instagram.reel")!.loudness!;
      expect(Math.abs(l.lufs - t.targetLufs)).toBeLessThanOrEqual(2);
      expect(l.truePeakDb).toBeLessThanOrEqual(t.maxTruePeakDb);
      expect(r.spend.aedMicros).toBeLessThanOrEqual(r.spend.sheetAedMicros);
      fs.writeFileSync(`${dir}/spend.json`, JSON.stringify(
        { spend: r.spend, renderMs: r.renderMs, route: r.route }));
      if (ocrReady()) {
        const png = await frameAt(r.file, 4.5, `${dir}/arabic.png`);
        const crop = await readBand(png, "ar", localOcr, dir);
        expect(crop.join(" ")).toContain("هادئ");
      }
    });
});

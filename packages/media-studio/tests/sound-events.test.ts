// Sound named by event and time, from the composition JSON to a
// measured file. No browser is needed: the mix is the studio's own.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { marketingStudioValidate } from "@payroll/marketing-studio";
import { mixAudio } from "../../studio/src/audio";
import { audioParts } from "../src/analyse-audio";
import { withSoundEvents } from "../src/sound-events";

const base = { canvas: { width: 64, height: 64, fps: 30, frames: 180 },
  safe: { top: 0, bottom: 0, left: 0, right: 0 },
  fonts: [{ id: "f", lang: "en", weight: 400, file: "f.woff2" }],
  tracks: [{ id: "t", clips: [] }] };
const piece = (events: unknown) => JSON.stringify({ ...base,
  soundEvents: events });
let work: string;

beforeAll(() => { work = fs.mkdtempSync(path.join(os.tmpdir(), "se-")); });
afterAll(() => fs.rmSync(work, { recursive: true, force: true }));

describe("sound events in a composition", () => {
  it("leaves a composition without events as it was", () => {
    const s = JSON.stringify(base);
    expect(withSoundEvents(s, work)).toBe(s);
    expect(withSoundEvents("not json", work)).toBe("not json");
  });

  it("gives a composition the studio accepts", () => {
    const out = withSoundEvents(piece([{ event: "bed", at: 0 },
      { event: "whoosh", at: 1 }, { event: "hit", at: 2.5 },
      { event: "tick", at: 4 }]), work);
    const c = JSON.parse(out);
    expect(c.soundEvents).toBeUndefined();
    expect(c.cues).toHaveLength(4);
    expect(marketingStudioValidate(c)).toMatchObject({ ok: true });
  });

  it("refuses a name outside the kit and a time outside the film", () => {
    expect(() => withSoundEvents(piece([{ event: "boom", at: 1 }]), work))
      .toThrow(/not a sound of the kit/);
    expect(() => withSoundEvents(piece([{ event: "hit", at: 9 }]), work))
      .toThrow(/inside the film/);
  });

  it("mixes to the platform loudness and reports it", async () => {
    const c = JSON.parse(withSoundEvents(piece([{ event: "bed", at: 0 },
      { event: "whoosh", at: 1 }, { event: "hit", at: 2.5 },
      { event: "tick", at: 4 }, { event: "rise", at: 5 }]), work));
    const sources = Object.fromEntries(c.sources.map((s: { id: string;
      path: string }) => [s.id, { ...s, kind: "sound" }]));
    const wav = path.join(work, "out.wav");
    const ok = await mixAudio({ composition: c, sources, derived: {} } as
      never, wav);
    expect(ok).toBe(true);
    const a = await audioParts(wav);
    const l = a.loudness;
    expect(l.status).toBe("present");
    if (l.status !== "present") return;
    const clip = l.clips[0];
    process.stdout.write(`loudness ${clip?.integratedLufs} LUFS, true peak `
      + `${clip?.truePeakDbtp} dBTP, range ${clip?.rangeLu} LU\n`);
    expect(Math.abs((clip?.integratedLufs ?? 0) + 14)).toBeLessThan(1);
    expect(clip?.truePeakDbtp ?? 0).toBeLessThanOrEqual(-1);
    expect(a.clippingAndSilence).toMatchObject({ status: "present" });
  }, 60000);
});

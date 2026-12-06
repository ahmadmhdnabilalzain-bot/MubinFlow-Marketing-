// `analyse`: measured from the file, every part present or missing
// with its reason, in the contract's shape.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MarketingAnalysis, MarketingRenderOutput } from "@payroll/contract";
import { CLIENT, SCENE, rig, skipReason, store } from "./kit";

const FLASH = SCENE.replace("window.seek=t=>{",
  "window.seek=t=>{s.style.background=Math.abs(t-0.5)<0.01?'#fff':'#000';");

async function put(files: ReturnType<typeof rig>["files"], args: string[]) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "an-"));
  const f = path.join(dir, "x.mp4");
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args, f]);
  const r = await files.put(CLIENT, { purpose: "media", extension: "mp4",
    bytes: new Uint8Array(fs.readFileSync(f)) });
  fs.rmSync(dir, { recursive: true, force: true });
  if (!r.ok) throw new Error(r.message);
  return r.ref;
}

const TONE = ["-f", "lavfi", "-i", "testsrc=size=160x90:rate=30:duration=1",
  "-f", "lavfi", "-i", "sine=frequency=440:duration=1", "-c:v", "libx264",
  "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest"];

describe("analysing a file with sound", () => {
  it("measures the sound and says what it did not measure", async () => {
    const { media, files } = rig();
    const ref = await put(files, TONE);
    const r = await media.analyse(CLIENT, ref);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const a = MarketingAnalysis.parse(r.analysis);
    expect(a.file).toBe(ref);
    expect(a.parts.technical.status).toBe("present");
    for (const k of ["loudness", "monoSumLoudness", "clippingAndSilence",
      "frames", "luminance", "shotBoundaries", "cutDifferences"] as const) {
      expect(a.parts[k].status, k).toBe("present");
    }
    for (const k of ["transcript", "scopes", "speechRate", "stemLevels",
      "soundToPictureOffset", "viewerReport"] as const) {
      const p = a.parts[k];
      expect(p.status, k).toBe("missing");
    }
    const l = a.parts.loudness;
    if (l.status === "present") {
      expect(l.clips[0]?.integratedLufs).toBeLessThan(0);
      expect(l.clips[0]?.integratedLufs).toBeGreaterThan(-40);
    }
    const t = a.parts.technical;
    if (t.status === "present") {
      expect(t.video?.width).toBe(160);
      expect(t.audio?.sampleRateHz).toBeGreaterThanOrEqual(8000);
    }
  }, 60_000);

  it("says there is no sound where there is none", async () => {
    const { media, files } = rig();
    const ref = await put(files, TONE.slice(0, 4).concat(["-c:v", "libx264",
      "-pix_fmt", "yuv420p"]));
    const r = await media.analyse(CLIENT, ref);
    if (!r.ok) throw new Error(r.message);
    const l = r.analysis.parts.loudness;
    expect(l.status === "missing" && l.why).toMatch(/no sound/);
    expect(r.analysis.parts.clippingAndSilence.status).toBe("missing");
  }, 60_000);

  it("refuses a file that is not there, or not a film", async () => {
    const { media, files } = rig();
    const a = await media.analyse(CLIENT, `${CLIENT}/media/none.mp4`);
    expect(a.ok === false && a.code).toBe("not-found");
    const junk = await files.put(CLIENT, { purpose: "media",
      extension: "mp4", bytes: new Uint8Array([1, 2, 3]) });
    if (!junk.ok) throw new Error("put");
    const b = await media.analyse(CLIENT, junk.ref);
    expect(b.ok === false && b.code).toBe("invalid-input");
  }, 60_000);
});

describe.skipIf(skipReason() !== null)("a rendered final", () => {
  it("shows a single-frame jump, in the render and the analysis",
    async () => {
      const { media, files } = rig();
      const source = await store(files, "scene", FLASH);
      const r = await media.renderPiece(CLIENT, { piece: "j1",
        route: "scene", source, mode: "final" });
      if (!r.ok) throw new Error(r.message);
      const o = MarketingRenderOutput.parse(r.rendered);
      expect(o.measures.jumpsAtMs.some((t) => Math.abs(t - 500) < 100))
        .toBe(true);
      const a = await media.analyse(CLIENT, o.file as string);
      if (!a.ok) throw new Error(a.message);
      const c = a.analysis.parts.cutDifferences;
      expect(c.status === "present" && c.shortShots
        .some((x) => x.frames === 1)).toBe(true);
    }, 240_000);
});

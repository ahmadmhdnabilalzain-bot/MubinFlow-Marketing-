// The rendered path, for real: a composition and a scene that name
// sound by event and time, rendered through the media route to a
// file, then analysed. Needs Chromium and the studio's assets.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MarketingAnalysis } from "@payroll/contract";
import { CLIENT, COMPOSITION, SCENE, rig, skipReason, store }
  from "./kit";
import { expectRendered } from "./shape";

const d = describe.skipIf(skipReason() !== null);
type Rig = ReturnType<typeof rig>;

const EVENTS = [{ event: "bed", at: 0 }, { event: "whoosh", at: 0.8 },
  { event: "hit", at: 1.5 }, { event: "tick", at: 2.2 },
  { event: "rise", at: 2.7 }];

function composition() {
  const c = JSON.parse(COMPOSITION);
  c.canvas.frames = 90;
  c.tracks.forEach((t: { clips: { to: number }[] }) => {
    t.clips.forEach((k) => { k.to = 89; });
  });
  return JSON.stringify({ ...c, soundEvents: EVENTS });
}

const scene = () => SCENE.replace("duration:1", "duration:3");
const cues = JSON.stringify({ cues: EVENTS });

/** Renders a final, analyses it, and checks the sound is in the file
 * and as long as the film. */
async function check(r: Rig, route: "composition" | "scene",
  source: string, more: unknown[], seconds: number) {
  const src = await store(r.files, route, source, more);
  const made = await r.media.renderPiece(CLIENT, { piece: "p1", route,
    source: src, mode: "final" });
  const o = await expectRendered(r.files, made, "final");
  const got = await r.files.read(CLIENT, o.file as never);
  if (!got.ok) throw new Error(got.message);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sr-"));
  const f = path.join(dir, "x.mp4");
  fs.writeFileSync(f, got.bytes);
  const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error",
    "-show_streams", "-of", "json", f]).toString()) as
    { streams: { codec_type: string; duration?: string }[] };
  fs.rmSync(dir, { recursive: true, force: true });
  const a = probe.streams.find((s) => s.codec_type === "audio");
  expect(a).toBeDefined();
  expect(Math.abs(Number(a?.duration) - seconds)).toBeLessThan(0.15);
  const an = await r.media.analyse(CLIENT, o.file as never);
  expect(an.ok).toBe(true);
  if (!an.ok) throw new Error(an.message);
  const parts = MarketingAnalysis.parse(an.analysis).parts;
  expect(parts.loudness.status).toBe("present");
  if (parts.loudness.status !== "present") return;
  const c = parts.loudness.clips[0];
  process.stdout.write(`${route}: audio ${a?.duration} s of ${seconds} s, `
    + `${c?.integratedLufs} LUFS, true peak ${c?.truePeakDbtp} dBTP\n`);
  expect(Math.abs((c?.integratedLufs ?? 0) + 14)).toBeLessThan(2);
  expect(c?.truePeakDbtp ?? 0).toBeLessThanOrEqual(-0.9);
}

d("sound named by event, rendered and analysed", () => {
  it("a composition has it in the file", async () => {
    await check(rig(), "composition", composition(), [], 3);
  }, 300_000);

  it("a scene has it in the file", async () => {
    await check(rig(), "scene", scene(),
      [{ path: "cues.json", text: cues }], 3);
  }, 300_000);
});

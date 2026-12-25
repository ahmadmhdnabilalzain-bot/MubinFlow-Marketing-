import path from "node:path";
import { getProfile, type DeliveryProfile } from
  "@payroll/marketing-delivery-profiles";
import { describe, expect, it } from "vitest";
import { deliver, exportFromProfile } from "../src/deliver";
import { ffmpeg } from "../src/ff";
import type { FinishingEngine } from "../src/finishing";
import { readTimeline } from "../src/timeline";
import { work } from "./support/env";

const reel = getProfile("instagram.reel") as DeliveryProfile;
const film = (w: number, h: number) => {
  const r = readTimeline({ canvas: { width: w, height: h, fps: 30 },
    sources: [{ id: "a", path: "a.mp4" }], tracks: [{ id: "v1",
      kind: "video", items: [{ id: "c1", source: "a", in: 0, out: 1 }] }] });
  if (!r.ok) throw new Error("bad");
  return r.timeline;
};

describe("export through a delivery profile", () => {
  it("takes settings from the profile and refuses another size", () => {
    expect(reel).toBeDefined();
    const w = reel.pixels?.deliver as { w: number; h: number };
    const e = exportFromProfile(reel, film(w.w, w.h));
    expect(e).toMatchObject({ codec: "H264", container: "MPEG4" });
    expect(exportFromProfile(reel, film(320, 180))).toMatchObject(
      { ok: false });
  });

  it("refuses a file the profile's checker refuses", async () => {
    const w = reel.pixels?.deliver as { w: number; h: number };
    const dir = work("deliver");
    const bad = path.join(dir, "bad.mp4");
    await ffmpeg(["-f", "lavfi", "-i", "testsrc2=s=320x180:r=30:d=1",
      "-c:v", "libx264", "-pix_fmt", "yuv420p", bad]);
    const stub = (): FinishingEngine => ({
      info: { id: "stub", tier: "professional", note: "" },
      conform: () => Promise.resolve(new Map()),
      change: () => Promise.reject(new Error("no")),
      grade: () => Promise.reject(new Error("no")),
      stabilise: () => Promise.reject(new Error("no")),
      render: () => Promise.resolve({ ok: true as const, mode: "final" as
        const, file: bad, frames: [], plan: [], measures: { frames: 30,
        seconds: 1, width: 320, height: 180, fps: 30, bytes: 1,
        loudnessLufs: null, sha256: null } }) });
    const r = await deliver(stub, film(w.w, w.h), { base: "/", work: dir,
      mode: "final" }, reel, "film");
    expect(r.ok).toBe(false);
    const said = r.ok ? "" : r.refusals.map((x) => x.message).join();
    expect(said).toContain("not a deliverable");
  });
});

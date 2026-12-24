// Review of the film code: a film with no sound renders and says so.
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { renderTimeline } from "../src/render";
import { readTimeline } from "../src/timeline";

it("renders a film with no sound and reports no loudness", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "silent-"));
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
    "testsrc=size=270x480:rate=24:duration=2", "-pix_fmt", "yuv420p",
    path.join(dir, "a.mp4")]);
  const t = readTimeline({ canvas: { width: 270, height: 480, fps: 24 },
    sources: [{ id: "s1", path: "a.mp4" }],
    tracks: [{ id: "v", kind: "video",
      items: [{ id: "c1", source: "s1", in: 0, out: 1 }] }] });
  if (!t.ok) throw new Error(JSON.stringify(t));
  const got = await renderTimeline(t.timeline,
    { base: dir, work: path.join(dir, "w"), mode: "final" });
  expect(got).toMatchObject({ ok: true,
    measures: { loudnessLufs: null } });
}, 60_000);

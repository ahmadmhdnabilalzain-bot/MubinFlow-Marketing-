// The Resolve engine against a recorded stand-in. The transcript was
// made by running the real bridge script against a stand-in for
// Resolve's scripting module (engines/resolve/stand-in): it proves the
// engine's calls and the bridge's mapping, not Resolve. The live proof
// (a GPU machine and a licence) is MARKETING_RESOLVE_LIVE=1.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ffmpeg } from "../src/ff";
import { oneCdl, resolveEngine } from "../src/resolve";
import type { CdlWire } from "../src/resolve-api";
import { readTimeline } from "../src/timeline";
import { work } from "./support/env";

const FIX = path.join(__dirname, "fixtures/resolve-transcript.json");
const STAND = path.join(__dirname, "../engines/resolve/stand-in");
// the work folder's name inside the transcript; each run has its own
const HOME = "/tmp/edit-proof-out/resolve-engine";

async function film(dir: string) {
  const src = path.join(dir, "a.mp4");
  await ffmpeg(["-f", "lavfi", "-i", "testsrc2=s=320x180:r=30:d=3",
    "-f", "lavfi", "-i", "sine=d=3", "-c:v", "libx264", "-pix_fmt",
    "yuv420p", "-shortest", src]);
  await ffmpeg(["-f", "lavfi", "-i", "color=c=blue:s=320x180:r=30:d=2",
    "-c:v", "libx264", "-pix_fmt", "yuv420p",
    path.join(dir, "film.mp4")]);
  const r = readTimeline({ title: "film", canvas: { width: 320,
    height: 180, fps: 30 }, sources: [{ id: "a", path: src }],
  tracks: [{ id: "v1", kind: "video", items: [
    { id: "c1", source: "a", in: 0, out: 1 },
    { id: "c2", source: "a", in: 1, out: 2, grade: { saturation: 1.2,
      gain: [1.1, 1, 0.9] } },
    { id: "c3", source: "a", in: 2, out: 3 }] }],
  grade: { lift: [0.01, 0, 0] } });
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r.timeline;
}

describe("the Resolve engine", () => {
  it("folds a clip grade and a film grade into one CDL", () => {
    const a: CdlWire = { slope: [2, 1, 1], offset: [0.1, 0, 0],
      power: [1, 1, 1], saturation: 1.2 };
    const b: CdlWire = { slope: [0.5, 1, 1], offset: [0.02, 0, 0],
      power: [1, 1, 1], saturation: 1 };
    expect(oneCdl(a, b)).toMatchObject({ slope: [1, 1, 1],
      offset: [0.07, 0, 0], saturation: 1.2 });
    expect(oneCdl({ ...a, power: [1.1, 1, 1] }, b)).toBe("power");
  });

});

// The live proof: a machine with a GPU, a licence and Resolve started
// with -nogui; the lead runs it, with RESOLVE_BRIDGE (the command that
// starts the bridge beside Resolve, e.g. "python3 bridge.py").

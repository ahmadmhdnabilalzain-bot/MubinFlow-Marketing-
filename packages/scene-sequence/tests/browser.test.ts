// Two real looks in headless Chromium, joined by a fade: the frames
// come from the library renderer, not a stand-in.
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { renderSequence } from "../src/index";
import type { FrameSource } from "../src/index";
import { colourAt, probe } from "./helpers";

const has = existsSync(process.env["CHROMIUM_PATH"] ??
  "/opt/pw-browsers/chromium");
const dir = mkdtempSync(path.join(os.tmpdir(), "seq-live-"));
let source: FrameSource, close: () => Promise<void>;
let hasLook: (id: string) => boolean;

beforeAll(async () => {
  if (!has) return;
  const m = await import("../live/source");
  ({ source, close } = await m.openSource());
  hasLook = m.hasLook;
}, 90_000);
afterAll(async () => { await close?.(); rmSync(dir, { recursive: true,
  force: true }); });

describe.skipIf(!has)("real looks in a sequence", () => {
  it("two shots and a fade: right frame count, frames not flat",
    async () => {
      const f = path.join(dir, "real.mp4");
      const spec = { width: 480, fps: 30, format: "mp4" as const, shots: [
        { look: "jade-flute-glass-001", seconds: 1.5 },
        { look: "ember-rays-011", seconds: 1.5,
          into: { kind: "fade" as const, seconds: 0.5 } }] };
      const r = await renderSequence(spec, f, source, { hasLook });
      const p = probe(f);
      expect(p.frames).toBe(r.plan.totalFrames);
      expect([p.w, p.h]).toEqual([480, 270]);
      const a = colourAt(f, 2), b = colourAt(f, r.plan.totalFrames - 2);
      expect(Math.abs(a[0]! - b[0]!) + Math.abs(a[1]! - b[1]!) +
        Math.abs(a[2]! - b[2]!)).toBeGreaterThan(12);
    }, 120_000);

  it("refuses an unknown look before drawing", async () => {
    await expect(renderSequence({ width: 480, fps: 30, format: "mp4",
      shots: [{ look: "no-such-look", seconds: 1 }] },
    path.join(dir, "x.mp4"), source, { hasLook }))
      .rejects.toThrow(/no such look/);
  });
});

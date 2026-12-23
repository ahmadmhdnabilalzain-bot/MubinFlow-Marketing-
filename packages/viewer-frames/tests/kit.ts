import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  marketingMemoryFiles, type MarketingClock,
} from "@payroll/marketing/marketing";
import type {
  ModelSession, SessionEnd, SessionRequest,
} from "@payroll/marketing-runner";

export const clock: MarketingClock = {
  now: async () => ({ ok: true, instant: "2026-12-06T09:00:00.000Z" }),
  localDate: async () => ({ ok: true, date: "2026-12-06" }) };

/** A made-up one-second clip: moving test pattern, no sound. */
export function clip(secs = 1): Uint8Array {
  const out = path.join(mkdtempSync(path.join(tmpdir(), "vf-")), "c.mp4");
  execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
    `testsrc=size=320x240:rate=12:duration=${secs}`, "-pix_fmt", "yuv420p",
    out]);
  return readFileSync(out);
}

export const END: SessionEnd = { reason: "finished", turns: 2,
  usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 },
  costMicros: 4321 };

export function scripted(
  script: (r: SessionRequest) => Promise<unknown>,
): ModelSession & { seen: SessionRequest[]; shown: number[] } {
  const seen: SessionRequest[] = []; const shown: number[] = [];
  return { seen, shown, run: async (r) => {
    seen.push(r);
    const s = await script(r);
    if (s !== undefined) shown.push(Number(s));
    return END;
  } };
}

export async function rig() {
  const files = marketingMemoryFiles(clock);
  const put = await files.put("demo-cafe", { purpose: "media",
    bytes: clip(), extension: "mp4" });
  if (!put.ok) throw new Error(put.message);
  return { files, file: put.ref };
}

export const good = (q: string, extra = {}) => ({ question: q,
  result: "answered", problemFound: false, answer: "Looks steady.",
  confidence: 0.8, fromFrame: 1, toFrame: 2, ...extra });
export const SEEN_IDS = ["motion", "artefacts", "product-true",
  "words-on-screen-readable", "about-after-two-seconds",
  "first-frame-stops-a-scroll", "one-thing-remembered"];

/** A made-up still picture: a test pattern, as a JPEG. */
export function still(): Uint8Array {
  const out = path.join(mkdtempSync(path.join(tmpdir(), "vf-")), "s.jpg");
  execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
    "testsrc=size=320x240:rate=1:duration=1", "-frames:v", "1", out]);
  return readFileSync(out);
}

export async function stillRig() {
  const files = marketingMemoryFiles(clock);
  const put = await files.put("demo-cafe", { purpose: "media",
    bytes: still(), extension: "jpg" });
  if (!put.ok) throw new Error(put.message);
  return { files, file: put.ref };
}

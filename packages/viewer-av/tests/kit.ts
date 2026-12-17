import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { AskAnswer, AskRequest, ClaudeAsk } from "../src";

/** A made-up two-second clip with a tone: picture and sound. */
export function clip(sound = true): Uint8Array {
  const out = path.join(mkdtempSync(path.join(tmpdir(), "av-")), "c.mp4");
  const a = sound ? ["-f", "lavfi", "-i", "sine=frequency=440:duration=2"]
    : [];
  execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
    "testsrc=size=320x240:rate=12:duration=2", ...a, "-pix_fmt", "yuv420p",
    "-shortest", out]);
  return readFileSync(out);
}

/** A clip on disk, and its path. */
export function clipFile(name = "c.mp4"): string {
  const f = path.join(mkdtempSync(path.join(tmpdir(), "av-")), name);
  writeFileSync(f, clip());
  return f;
}

/** A picture on disk (a JPEG cut from a test card). */
export function stillFile(name = "s.jpg"): string {
  const f = path.join(mkdtempSync(path.join(tmpdir(), "av-")), name);
  execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
    "testsrc=size=320x240:rate=1:duration=1", "-frames:v", "1", f]);
  return f;
}

export const answer = (text: string, over: Partial<AskAnswer> = {}):
  AskAnswer => ({ text, costUsd: 0.01, model: "claude-opus-5-5",
  inTok: 1000, outTok: 100, ...over });

/** A scripted model door: replies in order, remembers each request. A
 * reply that is an Error is thrown. */
export function scripted(...replies: (AskAnswer | Error)[]):
  ClaudeAsk & { seen: AskRequest[] } {
  const seen: AskRequest[] = [];
  const f = (async (r: AskRequest) => {
    seen.push(r);
    const n = replies[Math.min(seen.length - 1, replies.length - 1)]!;
    if (n instanceof Error) throw n;
    return n;
  }) as ClaudeAsk & { seen: AskRequest[] };
  f.seen = seen;
  return f;
}

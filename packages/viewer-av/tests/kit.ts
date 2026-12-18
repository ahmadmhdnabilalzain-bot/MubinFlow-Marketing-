import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync,
} from "node:fs";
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

const NOTES = mkdtempSync(path.join(tmpdir(), "av-notes-"));
mkdirSync(path.join(NOTES, "org", "motion-notes"), { recursive: true });
for (const f of ["motion-note-rules.json", "video-sheet.json"]) {
  copyFileSync(path.resolve(__dirname, "../../../org", f),
    path.join(NOTES, "org", f));
}
process.env.MF_NOTES_ROOT = NOTES;
const w = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`)
  .join(" ");
const SECTIONS = ["hook", "shots", "captions", "transitions", "effects",
  "sfx", "music", "voiceover", "colour", "typography", "pacing",
  "branding", "cta", "endingLoop"];

/** Files a valid motion note for a film's bytes (2 s, 320x240); with
 * `arabic` caption regions, or `words` set low for a note that is too
 * short. Returns the hash. */
export function fileNote(bytes: Uint8Array, o: { arabic?: number;
  words?: number } = {}): string {
  const sha = createHash("sha256").update(bytes).digest("hex");
  const per = o.words ?? 25;
  const note = { sha256: sha, measured: { durationS: 2, fpsStated: 12,
    fpsAverage: 12, width: 320, height: 240, aspectRatio: "4:3",
    frames: 24, duplicateFrames: 0, droppedFrames: 0, cutCount: 1,
    cutTimes: [1], hasAudio: true, sampleRateHz: 44100,
    loudnessLufs: -20 },
  timeline: [{ start: 0, end: 2, what: w(per), direction: w(per),
    speed: w(per), easing: w(per), smooth: true }],
  sections: Object.fromEntries(SECTIONS.map((k) => [k, k === "music"
    ? `${w(per)} estimated` : w(per)])),
  archetypes: [{ kind: "commercial", from: 0, to: 2 }],
  sheet: Object.fromEntries(["continuity", "performance",
    "cinematography", "realism"].map((k) => [k, w(per)])),
  arabicCaptions: Array.from({ length: o.arabic ?? 0 }, (_, i) => ({
    at: 0.5 + i * 0.4, box: { x: 0.1, y: 0.7, w: 0.6, h: 0.2 } })),
  model: "m", date: "d" };
  writeFileSync(path.join(NOTES, "org", "motion-notes", `${sha}.json`),
    JSON.stringify(note));
  return sha;
}

/** A clip on disk, and its path; its motion note is filed. */
export function clipFile(name = "c.mp4",
  o: { arabic?: number; words?: number } | false = {}): string {
  const f = path.join(mkdtempSync(path.join(tmpdir(), "av-")), name);
  const bytes = clip();
  // the same test card makes the same bytes: a clip with no note must
  // be unlike every other, so it is given its own tail
  const own = o === false ? Buffer.concat([bytes, Buffer.from(
    `${Date.now()}${Math.random()}`)]) : bytes;
  writeFileSync(f, own);
  if (o !== false) fileNote(bytes, o);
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

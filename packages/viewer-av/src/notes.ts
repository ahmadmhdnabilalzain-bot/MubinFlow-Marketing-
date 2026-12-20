// 4ox-allowed: crops of Arabic captions only (LEDGER 4na), no frames.
// A film is given to a model as its motion note and the figures code
// measured, never as frames (LEDGER 4or, 4ox). The notes are
// org/motion-notes/<sha256 of the film>.json, written by
// tools/motion-notes.mjs under the rules of org/motion-note-rules.json,
// which this file reads too: a note that breaks them is a gap. The one
// picture a film may add is a crop of each Arabic caption (LEDGER 4na).
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import {
  marketingNoteProblems, marketingNoteText, type MarketingMotionNote,
  type MarketingNoteBox, type MarketingNoteRules,
} from "@payroll/contract";
import type { Part } from "./claude";

const run = promisify(execFile);

/** The repository root: where org/motion-note-rules.json is found,
 * from `from` upward (or MF_NOTES_ROOT). */
export function notesRoot(env: Record<string, string | undefined> =
  process.env, from: string = process.cwd()): string {
  if (env.MF_NOTES_ROOT) return env.MF_NOTES_ROOT;
  for (let d = from, i = 0; i < 6; i++, d = path.dirname(d)) {
    if (existsSync(path.join(d, "org", "motion-note-rules.json"))) return d;
  }
  throw new Error("no org/motion-note-rules.json found");
}

const rulesOf = (root: string): MarketingNoteRules => {
  const read = (f: string) => JSON.parse(readFileSync(path.join(root,
    "org", f), "utf8"));
  return { ...read("motion-note-rules.json"),
    sheet: read("video-sheet.json") };
};
const f1 = (n: number) => n.toFixed(1);

/** A crop of one caption's region at its time, as a jpeg. */
async function cropOf(src: string, at: number, b: MarketingNoteBox,
  size: { w: number; h: number }): Promise<Uint8Array> {
  const px = (f: number, t: number) => Math.max(2,
    Math.round((f * t) / 2) * 2);
  const out = `${src}.${at}.jpg`;
  await run("ffmpeg", ["-y", "-v", "error", "-ss", String(at), "-i", src,
    "-frames:v", "1", "-vf", `crop=${px(b.w, size.w)}:${px(b.h, size.h)}:`
    + `${Math.round(b.x * size.w)}:${Math.round(b.y * size.h)}`, out]);
  return new Uint8Array(await readFile(out));
}

/** The parts of a film: its note and figures as text, then one crop for
 * each Arabic caption the note marks; a reason when it has no valid
 * note (a gap: frames are never the fallback). */
export async function filmNoteParts(label: string, file: string,
  root: string = notesRoot()): Promise<Part[] | string> {
  const bytes = new Uint8Array(await readFile(file));
  const sha = createHash("sha256").update(bytes).digest("hex");
  const f = path.join(root, "org", "motion-notes", `${sha}.json`);
  if (!existsSync(f)) return `motion note gap: ${label} has no note ${sha}`;
  const n = JSON.parse(readFileSync(f, "utf8")) as MarketingMotionNote;
  const r = rulesOf(root);
  const bad = n.sha256 === sha ? marketingNoteProblems(n, r)
    : ["the note is for another film"];
  if (bad.length > 0) return `motion note gap: ${label}: ${bad.join("; ")}`;
  const parts: Part[] = [{ type: "text",
    text: marketingNoteText(label, n, r) }];
  const caps = n.arabicCaptions ?? [];
  if (caps.length === 0) return parts;
  const dir = await mkdtemp(path.join(tmpdir(), "av-crops-"));
  try {
    const src = path.join(dir, `film${path.extname(file) || ".mp4"}`);
    await writeFile(src, bytes);
    const size = { w: n.measured.width as number,
      h: n.measured.height as number };
    for (const [i, c] of caps.entries()) {
      parts.push({ type: "text", text: `${label}: Arabic caption `
        + `${i + 1} of ${caps.length} at ${f1(c.at)} s (a crop of the `
        + "caption only)" }, { type: "image", mime_type: "image/jpeg",
        data: Buffer.from(await cropOf(src, c.at, c.box, size))
          .toString("base64") });
    }
  } finally { await rm(dir, { recursive: true, force: true }); }
  return parts;
}

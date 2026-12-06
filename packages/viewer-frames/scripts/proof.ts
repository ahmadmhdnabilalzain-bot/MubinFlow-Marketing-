// One live proof: a made-up clip whose content is known (drawn by
// FFmpeg), shown to the real model. Output outside the repository.
// Runs only with MARKETING_VIEWER_LIVE=1; never in `npm run check`.
import { execFileSync } from "node:child_process";
import {
  mkdirSync, readFileSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marketingMemoryFiles } from "@payroll/marketing/marketing";
import { sdkSession } from "@payroll/marketing-runner";
import { createFrameViewer, defaultViewerModel } from "../src";
import type { ViewerEvent } from "../src";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");
const OUT = process.env["MARKETING_VIEWER_OUT"] ?? "/tmp/viewer-proof";
const clock = { now: async () => ({ ok: true as const,
  instant: new Date().toISOString() }),
localDate: async () => ({ ok: true as const, date: "2026-12-06" }) };

/** A one-second clip: a red square slides left to right on dark blue,
 * with the words "SALE 20 AED" in white from the start. */
function draw(out: string) {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
    "color=c=0x102040:s=640x360:r=12:d=1", "-f", "lavfi", "-i",
    "color=c=red:s=80x80:r=12:d=1", "-filter_complex",
    "[0][1]overlay=x='t*480':y=150,drawtext=text='SALE 20 AED':"
    + "fontcolor=white:fontsize=48:x=170:y=40", "-pix_fmt", "yuv420p",
    out]);
}

async function main() {
  if (process.env["MARKETING_VIEWER_LIVE"] !== "1") return;
  mkdirSync(OUT, { recursive: true });
  const mp4 = path.join(OUT, "clip.mp4"); draw(mp4);
  const files = marketingMemoryFiles(clock);
  const put = await files.put("demo-cafe", { purpose: "media",
    bytes: readFileSync(mp4), extension: "mp4" });
  if (!put.ok) throw new Error(put.message);
  const events: ViewerEvent[] = [];
  const v = createFrameViewer({ files, clock,
    model: process.env["MARKETING_VIEWER_MODEL"] ?? defaultViewerModel(ROOT),
    session: sdkSession(process.env["MARKETING_RUNNER_CLAUDE"]
      ?? "/opt/node22/bin/claude"),
    sink: { event: (e) => { events.push(e); } } });
  const out = await v.watch("demo-cafe", put.ref);
  writeFileSync(path.join(OUT, "report.json"),
    JSON.stringify({ out, events }, null, 1));
  console.log(JSON.stringify(out, null, 1));
}
main().catch((e) => { console.error(e); process.exit(1); });

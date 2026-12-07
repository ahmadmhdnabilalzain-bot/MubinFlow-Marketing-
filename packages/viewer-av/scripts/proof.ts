// One live proof: a made-up clip with a tone, shown whole to the
// real provider. Runs only with MARKETING_VIEWER_AV_LIVE=1 and the
// key sealed under MARKETING_VIEWER_AV_KEY; never in `npm run check`.
// Output goes outside the repository.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  marketingMemoryHost, type MarketingClock,
} from "@payroll/marketing/marketing";
import { createAvViewer, type AvEvent } from "../src";

const OUT = process.env["MARKETING_VIEWER_AV_OUT"] ?? "/tmp/viewer-av-proof";
const clock: MarketingClock = {
  now: async () => ({ ok: true, instant: new Date().toISOString() }),
  localDate: async () => ({ ok: true,
    date: new Date().toISOString().slice(0, 10) }) };

/** Two seconds: a red square slides across dark blue under the words
 * "SALE 20 AED", with a 440 Hz tone and no speech. */
function draw(out: string) {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
    "color=c=0x102040:s=640x360:r=12:d=2", "-f", "lavfi", "-i",
    "color=c=red:s=80x80:r=12:d=2", "-f", "lavfi", "-i",
    "sine=frequency=440:duration=2", "-filter_complex",
    "[0][1]overlay=x='t*240':y=150,drawtext=text='SALE 20 AED':"
    + "fontcolor=white:fontsize=48:x=170:y=40", "-pix_fmt", "yuv420p",
    "-shortest", out]);
}

async function main() {
  if (process.env["MARKETING_VIEWER_AV_LIVE"] !== "1") return;
  const key = process.env["MARKETING_VIEWER_AV_KEY"];
  if (!key) throw new Error("MARKETING_VIEWER_AV_KEY is not set");
  mkdirSync(OUT, { recursive: true });
  const mp4 = path.join(OUT, "clip.mp4"); draw(mp4);
  const host = marketingMemoryHost();
  const put = await host.ports.files.put("demo-cafe", { purpose: "media",
    bytes: readFileSync(mp4), extension: "mp4" });
  const sealed = await host.ports.secrets.seal("demo-cafe",
    { purpose: "platform-token", value: key });
  if (!put.ok || !sealed.ok) throw new Error("set-up failed");
  const events: AvEvent[] = [];
  const v = createAvViewer({ files: host.ports.files,
    secrets: host.ports.secrets, cap: host.capabilities.adapter, clock,
    keyClient: "demo-cafe", keyRef: sealed.ref, paidTier: true,
    mayLeave: () => true,
    ...(process.env["MARKETING_VIEWER_AV_MODEL"]
      ? { model: process.env["MARKETING_VIEWER_AV_MODEL"] } : {}),
    sink: { event: (e) => { events.push(e); } } });
  const out = await v.watch("demo-cafe", put.ref);
  writeFileSync(path.join(OUT, "report.json"),
    JSON.stringify({ out, events }, null, 1));
  console.log(JSON.stringify(out, null, 1));
}
main().catch((e) => { console.error(e); process.exit(1); });

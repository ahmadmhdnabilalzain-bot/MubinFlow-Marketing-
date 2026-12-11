// The picture sheet the designer's export reads: the lossless master
// (drawn here by ffmpeg, a made-up picture) and the sheet that names
// it, both stored under the client as the media step would store them.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { MarketingFiles } from "@payroll/marketing/marketing";
import { CLIENT } from "./client";

export type Files = MarketingFiles;

const put = async (f: Files, purpose: string, ext: string,
  bytes: Uint8Array) => {
  const w = await f.put(CLIENT, { purpose: purpose as never,
    extension: ext, bytes });
  if (!w.ok) throw new Error(`sheet: ${w.message}`);
  return w.ref;
};

/** Draws the master and stores it and the sheet; the sheet's ref. */
export async function pictureSheet(f: Files, ratio = "1:1", size = 2160) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sheet-"));
  try {
    const png = path.join(dir, "master.png");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
      `color=c=0x6B4F3A:s=${size}x${size}:d=1`, "-vf",
      `drawbox=x=iw*0.1:y=ih*0.1:w=iw*0.4:h=ih*0.4:color=0xF2E8CF:t=fill`,
      "-frames:v", "1", "-pix_fmt", "rgb24", png]);
    const master = await put(f, "media", "png",
      new Uint8Array(fs.readFileSync(png)));
    const sheet = { pictures: [{ master, ratio }] };
    return put(f, "request-sheet", "json", new TextEncoder().encode(
      JSON.stringify(sheet)));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

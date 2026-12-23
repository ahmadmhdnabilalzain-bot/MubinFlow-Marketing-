// Proof: our image-effects looks applied to a rendered slide.
// Run after prove.mjs: node --import tsx lab/cap-map/social-static/effects.mjs
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { marketingRender, marketingFromRgba8, marketingPng }
  from "../../../packages/image-effects/src/index.ts";
const dir = new URL("./out/", import.meta.url).pathname;
const src = `${dir}1-post-en-poster/slide-1.png`;
const W = 540, H = 540;
const raw = execFileSync("ffmpeg", ["-loglevel", "error", "-i", src,
  "-vf", `scale=${W}:${H}`, "-f", "rawvideo", "-pix_fmt", "rgba", "-"],
{ maxBuffer: 1 << 26 });
const r0 = marketingFromRgba8(W, H, raw);
const log = [];
for (const slug of ["halftone-generator", "riso-offset", "linocut"]) {
  try {
    const res = marketingRender(slug, r0, {}, 0);
    fs.writeFileSync(`${dir}effect-${slug}.png`, marketingPng(res.raster));
    log.push(`ok  ${slug}`);
  } catch (e) { log.push(`ERR ${slug}: ${String(e.message).slice(0, 120)}`); }
}
fs.writeFileSync(`${dir}effects-run.txt`, log.join("\n") + "\n");
console.log(log.join("\n"));

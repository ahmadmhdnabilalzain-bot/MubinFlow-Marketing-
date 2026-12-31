// A look at one pack's slides: tsx live/pack-sheet.ts <brand id> <out dir>
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "node:fs";
import { PACK_BRANDS } from "../src/pack-brands";
import { appsSlide, colourSlide, coverSlide, logosSlide, principlesSlide,
  usageSlide } from "../src/pack-slides";

const [id = "noorla-skincare", out = "pack"] = process.argv.slice(2);
const spec = PACK_BRANDS.find((b) => b.id === id)!;
mkdirSync(out, { recursive: true });
const fns = { cover: coverSlide, logos: logosSlide, colour: colourSlide,
  apps: appsSlide, usage: usageSlide, principles: principlesSlide };
for (const [k, f] of Object.entries(fns)) {
  const img = await loadImage(Buffer.from(f(spec)));
  const cv = createCanvas(1920, 1080);
  cv.getContext("2d").drawImage(img, 0, 0);
  writeFileSync(`${out}/${k}.png`, cv.toBuffer("image/png"));
}
console.log("ok", out);

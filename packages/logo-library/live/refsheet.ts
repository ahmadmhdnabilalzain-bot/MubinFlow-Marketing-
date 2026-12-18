// A contact sheet of the HorizonX desktop captures of the logo rows
// (held by hash; pulled with tools/references.mjs). tsx live/refsheet.ts
// <out.png> <part: d|d2|d3> [from] [count]
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../../..");
const [out = "refs.png", part = "d", from = "0", count = "30"] =
  process.argv.slice(2);
const dir = path.join(root, `lab/w-hx-${part}/shots/logos`);
const names = readdirSync(dir).sort().slice(Number(from),
  Number(from) + Number(count));
const cols = 4, cell = 330;
const cv = createCanvas(cols * cell, Math.ceil(names.length / cols) * (cell
  * 0.6));
const g = cv.getContext("2d");
g.fillStyle = "#ffffff"; g.fillRect(0, 0, cv.width, cv.height);
for (const [i, n] of names.entries()) {
  const f = path.join(dir, n, "desktop.png");
  if (!existsSync(f)) continue;
  const img = await loadImage(f);
  const x = (i % cols) * cell, y = Math.floor(i / cols) * (cell * 0.6);
  g.drawImage(img, 54, 320, 692, 368, x, y, cell - 6, (cell - 6) * 368 / 692);
  g.fillStyle = "#c00"; g.font = "13px sans-serif";
  g.fillText(n, x + 4, y + cell * 0.6 - 6);
}
writeFileSync(out, cv.toBuffer("image/png"));
console.log(`${names.length} -> ${out}`);

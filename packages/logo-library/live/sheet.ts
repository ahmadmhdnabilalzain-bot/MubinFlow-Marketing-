// A contact sheet of the logos, for the eye: static svgs on a grid.
// tsx live/sheet.ts [out.png] [family] [ground]
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
import { MARKETING_LOGOS, marketingLogoSvg } from "../src/catalogue";

const out = process.argv[2] ?? "sheet.png";
const fam = process.argv[3];
const ground = process.argv[4] ?? "#ffffff";
const from = Number(process.argv[5] ?? 0), count = Number(process.argv[6]
  ?? 999);
const want = (fam ?? "all").split(",");
const list = MARKETING_LOGOS.filter((l) => want.includes("all")
  || want.includes(l.family) || want.includes(l.id)).slice(from, from + count);
const cols = 4, cell = 330, pad = 10;
const rows = Math.ceil(list.length / cols);
const cv = createCanvas(cols * cell, rows * (cell * 0.62 + 24));
const g = cv.getContext("2d");
g.fillStyle = ground; g.fillRect(0, 0, cv.width, cv.height);
for (const [i, l] of list.entries()) {
  const svg = marketingLogoSvg(l.id, { animate: false, width: cell - pad * 2,
    ground: "#f2f2f2" });
  const img = await loadImage(Buffer.from(svg));
  const x = (i % cols) * cell + pad;
  const y = Math.floor(i / cols) * (cell * 0.62 + 24);
  g.drawImage(img, x, y + pad, cell - pad * 2, (cell - pad * 2) * img.height
    / img.width);
  g.fillStyle = "#888"; g.font = "13px sans-serif";
  g.fillText(l.id, x, y + cell * 0.62 + 10);
}
writeFileSync(out, cv.toBuffer("image/png"));
console.log(`${list.length} logos -> ${out}`);

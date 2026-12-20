// Draws the app icons into public/icons (run: pnpm tsx scripts/make-icons.ts).
import { createCanvas } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/icons/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

function draw(size: number, maskable: boolean): Buffer {
  const c = createCanvas(size, size), g = c.getContext("2d");
  g.fillStyle = "#0b6e63";
  if (maskable) g.fillRect(0, 0, size, size);
  else { g.beginPath(); g.roundRect(0, 0, size, size, size * 0.22);
    g.fill(); }
  // an "M" drawn as a path, so no font is needed
  const s = maskable ? 0.28 : 0.32, a = size * s, b = size - a;
  g.strokeStyle = "#ffffff"; g.lineWidth = size * 0.085;
  g.lineJoin = "round"; g.lineCap = "round";
  g.beginPath(); g.moveTo(a, b); g.lineTo(a, a);
  g.lineTo(size / 2, size * 0.58); g.lineTo(b, a); g.lineTo(b, b);
  g.stroke();
  return c.toBuffer("image/png");
}
writeFileSync(`${OUT}icon-192.png`, draw(192, false));
writeFileSync(`${OUT}icon-512.png`, draw(512, false));
writeFileSync(`${OUT}maskable-512.png`, draw(512, true));

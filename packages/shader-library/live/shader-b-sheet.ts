// Contact sheets of lane shader-b, small: desktop, tablet and phone
// frames of each look. npx tsx live/shader-b-sheet.ts <from> <to>
// [--mirrored] [--out dir] [--wide]
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { shaderBRows } from "../src/looks/shader-b";
import { openLooks } from "./looks-bundle";

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(n);
const at = args.indexOf("--out");
const here = path.dirname(fileURLToPath(import.meta.url));
const out = at >= 0 ? args[at + 1]! : path.resolve(here,
  "../../../lab/w-library-parity/shader-b");
const [from = 0, to = 999] = args.filter((a) => /^\d+$/.test(a))
  .map(Number);
const over = flag("--mirrored") ? { mirrored: "on" } : {};
const sizes: [number, number][] = flag("--wide") ? [[480, 270]]
  : [[320, 180], [135, 180], [83, 180]];

const main = async () => {
  const rows = shaderBRows().slice(from, to);
  const { browser, page, frame } = await openLooks();
  const cells: { name: string; shots: string[] }[] = [];
  for (const r of rows) {
    const shots: string[] = [];
    for (const [w, h] of sizes) shots.push((await frame(r, over, 2, w, h,
      "image/jpeg")).toString("base64"));
    cells.push({ name: r.id, shots });
  }
  const per = flag("--wide") ? 3 : 2;
  await page.setViewportSize({ width: per * (flag("--wide") ? 488 : 566),
    height: 200 });
  await page.setContent(`<body style="margin:0;background:#777;font:12px
  monospace;display:flex;flex-wrap:wrap">${cells.map((c) => `<div
  style="margin:4px"><div style="display:flex;gap:3px">${c.shots.map(
    (s) => `<img src="data:image/jpeg;base64,${s}">`).join("")}</div>
  ${c.name}</div>`).join("")}</body>`);
  mkdirSync(out, { recursive: true });
  const name = `sheet-${String(from).padStart(3, "0")}`
    + `${flag("--mirrored") ? "-ar" : ""}${flag("--wide") ? "-w" : ""}`;
  writeFileSync(path.join(out, `${name}.jpg`), await page.screenshot(
    { fullPage: true, type: "jpeg", quality: 72 }));
  console.log(path.join(out, `${name}.jpg`));
  await browser.close();
};
void main();

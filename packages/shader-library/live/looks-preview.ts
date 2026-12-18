// A quick contact sheet of every technique, in one palette, to look at.
//   npx tsx live/looks-preview.ts <out.png> [paletteIndex] [t]
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { openLooks } from "./looks-bundle";
import { MARKETING_TECHNIQUES } from "../src/looks/techniques";
import { marketingPaletteAt } from "../src/looks/palettes";

const out = process.argv[2] ?? "preview.png";
const pal = marketingPaletteAt(Number(process.argv[3] ?? 0));
const t = Number(process.argv[4] ?? 2);
const only = process.argv.slice(5);
const { browser, frame } = await openLooks();
const files: string[] = [];
for (const tech of MARKETING_TECHNIQUES) {
  if (only.length && !only.includes(tech.id)) continue;
  const row = { id: `x-${tech.id}`, name: tech.name, tech: tech.id,
    colours: [...pal.hex], stops: [1, 7, 1, 5], grain: [0, 1, .01, .2],
    speed: [0, 3, .02, .8], choices: [], answers: [],
    ranges: tech.labels.map((_, i) => ({ slot: i, min: 0, max: 6,
      step: .01, def: tech.fallback[i]! })) };
  try {
    const png = await frame(row, {}, t, 292, 385);
    const f = `/tmp/look-${tech.id}.png`;
    writeFileSync(f, png); files.push(f);
  } catch (e) { console.error(tech.id, String(e).slice(0, 400)); }
}
await browser.close();
execFileSync("convert", [...files, "+append", out]);
console.log("wrote", out, files.length);

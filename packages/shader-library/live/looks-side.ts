// Ours beside the held reference, for a few rows (a look-at, not a
// verdict).  npx tsx live/looks-side.ts <out.png> <t> <slug> [slug ...]
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { openLooks } from "./looks-bundle";
import { catalogueRows } from "./gen-looks";
import { answersOf } from "./sources";
import { slugOf } from "./classify";
import looks from "../src/looks/looks.json" with { type: "json" };
import type { MarketingLookRow } from "../src/looks/types";

export const REFS = process.env["MF_REFERENCES_DIR"]
  ?? "/home/user/mubinflow-references";
/** The stage of a capture: the canvas box measured on the page. */
export const CROP = "582x770+369+15";

const [out, t, ...slugs] = process.argv.slice(2);
const cat = new Map(catalogueRows().map((r) => [slugOf(r.url), r]));
const { browser, frame } = await openLooks();
const files: string[] = [];
for (const slug of slugs) {
  const c = cat.get(slug) as unknown as { url: string;
    capture: { dir: string } };
  const row = (looks as MarketingLookRow[]).find((l) =>
    answersOf(l).includes(c.url))!;
  const mine = `/tmp/side-${slug}-ours.png`;
  writeFileSync(mine, await frame(row, {}, Number(t), 291, 385));
  const ref = `/tmp/side-${slug}-ref.png`;
  execFileSync("convert", [path.join(REFS, c.capture.dir, "desktop.png"),
    "-crop", CROP, "+repage", "-resize", "291x385!", ref]);
  files.push(ref, mine);
}
await browser.close();
execFileSync("montage", [...files, "-tile", "8x", "-geometry",
  "200x264+2+2", "-background", "#222", out!]);
console.log("wrote", out);
void readFileSync;

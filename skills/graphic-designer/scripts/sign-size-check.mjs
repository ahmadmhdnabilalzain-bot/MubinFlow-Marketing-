// Checks sign letter heights against reading distance. Floor used by
// the pack: 25 mm of letter height per 3 m of distance [judgment], and a
// 1.5 factor for moving viewers. Usage: node sign-size-check.mjs
// <file.json> where the file is [{"name","text_mm","distance_m",
// "moving"}]. Exit 0 all pass, 1 any fail, 2 bad input.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const MM_PER_M = 25 / 3;

export function minHeight(distanceM, moving = false) {
  if (!(distanceM > 0)) throw new Error("distance must be above 0");
  return distanceM * MM_PER_M * (moving ? 1.5 : 1);
}

export function checkSigns(signs) {
  return signs.map((s) => {
    const need = minHeight(s.distance_m, Boolean(s.moving));
    const ok = Number(s.text_mm) >= need;
    return { name: s.name, need: Math.round(need), have: s.text_mm, ok };
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    const rows = checkSigns(JSON.parse(readFileSync(process.argv[2], "utf8")));
    for (const r of rows) {
      console.log(`${r.ok ? "pass" : "FAIL"} ${r.name}: ` +
        `${r.have} mm, needs ${r.need} mm`);
    }
    process.exit(rows.every((r) => r.ok) ? 0 : 1);
  } catch (e) {
    console.error(`bad input: ${e.message}`);
    process.exit(2);
  }
}

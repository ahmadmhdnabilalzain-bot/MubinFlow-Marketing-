// node --import tsx lab/w-arabic/vet/run.mjs <set.json> <scores.json>
import fs from "node:fs";
import { vetAll } from "../../../packages/arabic-gate/src/vet.ts";
const [src, dst] = process.argv.slice(2);
const set = JSON.parse(fs.readFileSync(src, "utf8"));
const scores = await vetAll(set);
fs.writeFileSync(dst, JSON.stringify(scores, null, 1));
for (const s of scores) {
  console.log(`\n== ${s.tool} ran=${s.ran} ${s.why ?? ""}`);
  if (!s.ran) continue;
  console.log(`caught ${s.caughtAll.join("/")}`, JSON.stringify(s.caught));
  console.log(`false alarms ${s.falseAlarms} on ${s.goodLines} good lines`);
  s.alarms.forEach((a) => console.log("  alarm:", a));
  s.missed.forEach((a) => console.log("  missed:", a));
}

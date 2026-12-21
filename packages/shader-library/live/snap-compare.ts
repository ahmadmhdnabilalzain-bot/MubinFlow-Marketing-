// Compares two folders made by snap-all.ts: the mean absolute pixel
// difference of each frame, of 255, over the RGB channels. Exits 1
// when a frame is missing or any frame's mean is at or over the limit.
//   tsx live/snap-compare.ts <before> <after> [limit=0.5]
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const [a, b, lim] = [process.argv[2] ?? "", process.argv[3] ?? "",
  Number(process.argv[4] ?? 0.5)];
const rows: [number, string][] = [];
const bad: string[] = [];
for (const f of readdirSync(a).filter((x) => x.endsWith(".raw"))) {
  const other = path.join(b, f);
  if (!existsSync(other)) { bad.push(`${f}: missing`); continue; }
  const x = readFileSync(path.join(a, f)), y = readFileSync(other);
  if (x.length !== y.length) { bad.push(`${f}: size differs`); continue; }
  let sum = 0, n = 0;
  for (let i = 0; i < x.length; i++) {
    if (i % 4 === 3) continue;
    sum += Math.abs(x[i]! - y[i]!); n++;
  }
  rows.push([sum / n, f]);
}
rows.sort((p, q) => q[0] - p[0]);
const kinds = ["site", "lib", "look"];
for (const k of kinds) {
  const r = rows.filter(([, f]) => f.startsWith(`${k}-`));
  if (r.length) console.log(`${k}: ${r.length} frames, worst mean `
    + `${r[0]![0].toFixed(4)} of 255 (${r[0]![1]})`);
}
const over = rows.filter(([m]) => m >= lim);
console.log(`${rows.length} frames compared, ${over.length} at or over `
  + `${lim}, ${bad.length} missing or resized`);
if (over.length || bad.length) process.exit(1);

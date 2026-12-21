// Free proof for the packaging flats: build both for a made-up brand,
// write them out and print the pre-flight report. No order, no spend.
import { mkdirSync, writeFileSync } from "node:fs";
import { parseIdentity } from "../src";
import { DEFAULT_SPEC } from "../src/packaging";
import { packagingFiles } from "../src/packaging-pdf";
import { sidra } from "../tests/brands";

const out = process.argv[2] ?? "/tmp/packaging-proof";
mkdirSync(out + "/packaging", { recursive: true });
const id = parseIdentity(sidra);
const s = DEFAULT_SPEC;
console.log(`Made-up brand: ${id.name}. Carton ${s.carton.w} x ` +
  `${s.carton.d} x ${s.carton.h} mm, label ${s.label.w} x ${s.label.h} mm.`);
const files = await packagingFiles(id);
let bad = 0;
for (const f of files) {
  writeFileSync(`${out}/${f.path}`, f.bytes);
  console.log(`\n${f.path} (${f.bytes.length} bytes)`);
  for (const c of f.checks) {
    bad += c.ok ? 0 : 1;
    console.log(`  ${c.ok ? "pass" : "FAIL"} ${c.name}: ${c.detail[0]}`);
  }
}
console.log(`\n${files.length} files, ${bad} failed checks.`);
process.exit(bad ? 1 : 0);

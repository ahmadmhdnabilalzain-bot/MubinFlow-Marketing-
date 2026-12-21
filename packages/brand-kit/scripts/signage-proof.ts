// Free proof for the signage flats: builds the four flats for a
// made-up brand, reads each back, and prints the preflight report.
import { mkdirSync, writeFileSync } from "node:fs";
import { SIGNS, placeLogo, realNote, signageFiles } from "../src/signage";
import { sidra } from "../tests/brands";

const out = process.argv[2] ?? "/tmp/signage-proof";
mkdirSync(out, { recursive: true });
const files = await signageFiles(sidra);
console.log(`Signage proof, ${sidra.name} (made-up brand), ` +
  `${files.length} files`);
for (const s of SIGNS) console.log("-", realNote(placeLogo(sidra, s)));
console.log("\nPreflight report");
let bad = 0;
for (const f of files) {
  writeFileSync(`${out}/${f.path.split("/").pop()}`, f.bytes);
  for (const c of f.checks) {
    if (!c.ok) bad++;
    console.log(c.ok ? "PASS" : "FAIL", c.name, c.detail.join("; "));
  }
}
console.log(`\n${files.length} files, ${bad} failing checks`);
if (bad) process.exit(1);

import { mkdirSync } from "node:fs";
import { buildKit, writeKit } from "../src";
import { sidra } from "../tests/brands";

const out = process.argv[2] ?? "/tmp/brand-kit-proof";
mkdirSync(out, { recursive: true });
const t = Date.now();
const kit = buildKit(sidra);
writeKit(kit, out + "/sidra");
console.log(kit.files.length, "files", Date.now() - t, "ms");
for (const c of kit.checks.slice(0, 6)) console.log(c.name, c.ok, c.detail);
import { writeFileSync } from "node:fs";
import { contactSheet } from "../src/contact";
for (const mode of ["full", "smallest"] as const) {
  writeFileSync(`${out}/sheet-${mode}.png`, contactSheet(sidra, mode));
  for (const [n, only] of [["en", ["mark", "horizontal", "stacked"]],
    ["ar", ["mark", "arabic"]], ["both", ["bilingual"]]] as const) {
    writeFileSync(`${out}/sheet-${mode}-${n}.png`,
      contactSheet(sidra, mode, [...only]));
  }
}

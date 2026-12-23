// Free proof for the mock-up scenes: writes the four scenes for a
// made-up brand and prints each file's size and checks.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { parseIdentity } from "../src";
import { mockupFiles } from "../src/mockups";
import { sidra } from "../tests/brands";

const out = process.argv[2] ?? "/tmp/mockups-proof";
mkdirSync(out, { recursive: true });
const id = parseIdentity(sidra);
for (const f of mockupFiles(id)) {
  const name = f.path.split("/").pop()!;
  writeFileSync(`${out}/${name}`, f.bytes);
  const sha = createHash("sha256").update(f.bytes).digest("hex");
  console.log(`${f.path} ${f.bytes.length} bytes sha256 ${sha.slice(0, 16)}`);
  for (const c of f.checks) {
    console.log(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}: ${c.detail[0]}`);
  }
}

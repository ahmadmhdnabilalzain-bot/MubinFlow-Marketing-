// The proof against a public page, behind a flag. Nothing is written
// inside the repository: the pictures and the facts go to the folder
// named by `--out`. Run: `tsx scripts/proof.ts --live <address> --out <dir>`
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { marketingMemoryFiles } from "@payroll/marketing/marketing";
import { createSiteLook } from "../src";

const arg = (k: string) => process.argv[process.argv.indexOf(k) + 1];
const live = process.argv.includes("--live");
const address = live ? arg("--live") : undefined;
const out = arg("--out");
if (!live || !address || address.startsWith("--") || !out) {
  console.error("usage: proof.ts --live <address> --out <dir>");
  process.exit(2);
}
mkdirSync(out, { recursive: true });
const clock = { now: async () => ({ ok: true as const,
  instant: new Date().toISOString() }),
localDate: async () => ({ ok: true as const,
  date: new Date().toISOString().slice(0, 10) }) };
const files = marketingMemoryFiles(clock);
const proxy = process.env["HTTPS_PROXY"];
const port = createSiteLook({ files, seconds: 45,
  ...(proxy ? { proxy, trustProxy: true } : {}) });
const host = new URL(address).hostname;
const r = await port.look("proof", { address, view: "desktop",
  allowed: [host, `www.${host.replace(/^www\./, "")}`,
    host.replace(/^www\./, "")] });
if (!r.ok) {
  console.log(JSON.stringify({ ok: false, code: r.code,
    message: r.message }));
  process.exit(1);
}
let n = 0;
for (const p of r.looked.pictures) {
  const f = await files.read("proof", p.ref);
  if (f.ok) writeFileSync(join(out, `look-${n++}.png`), f.bytes);
}
writeFileSync(join(out, "facts.json"), JSON.stringify(r.looked, null, 2));
console.log(JSON.stringify({ ok: true, pictures: n,
  pageHeightPx: r.looked.pageHeightPx, facts: r.looked.facts }, null, 1));

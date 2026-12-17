// Live run: builds the whole kit for three made-up clients through the
// real flow (buildBusinessKit, every check) and files the card pages
// and their check results: `tsx scripts/live-cards.ts <out dir>`.
import { mkdirSync, writeFileSync } from "node:fs";
import { buildBusinessKit } from "../src/kit";
import { identity } from "../tests/fixtures";
import { cafeIdentity, cafeShot, clinicIdentity, clinicShot,
  contractingShot } from "../tests/fixtures-more";

const out = process.argv[2];
if (!out) throw new Error("usage: live-cards <dir>");
mkdirSync(out, { recursive: true });
const again = (s: object): unknown => JSON.parse(JSON.stringify(s));
const cases = [["contracting", identity, again(contractingShot)],
  ["clinic", clinicIdentity, again(clinicShot)],
  ["cafe", cafeIdentity, again(cafeShot)]] as const;
const log = [`run ${new Date().toISOString()} through buildBusinessKit`];
for (const [n, id, sheet] of cases) {
  const kit = await buildBusinessKit({ identity: id, sheet });
  for (const f of kit.files.filter((x) => x.path.startsWith("card/"))) {
    writeFileSync(`${out}/${n}-${f.path.replace("/", "-")}`, f.bytes);
    const cs = f.checks.map((c) => `${c.name}=${c.ok ? "ok" : "FAIL"}`);
    log.push(`${n} ${f.path} ${f.bytes.length} bytes ${cs.join(" ")}`);
  }
  const bad = kit.checks.filter((c) => !c.ok).length;
  log.push(`${n}: ${kit.checks.length} kit checks, ${bad} failing`);
}
writeFileSync(`${out}/run.txt`, log.join("\n") + "\n");
console.log(log.join("\n"));

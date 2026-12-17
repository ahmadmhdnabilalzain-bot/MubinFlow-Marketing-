// Live run, business kit (LEDGER 4kg): the real kit builder with every
// check, for a made-up contractor, the deck and profile carrying a
// picture made through the metered route today.
//   cd packages/business-kit && npx tsx ../../lab/claude/w-kit-visual/live-business.mts <out>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { buildBusinessKit, writeBusinessKit, renderForm } from "../../../packages/business-kit/src";
import { identity, rawSheet, sheet } from "../../../packages/business-kit/tests/fixtures";
import { DATA } from "../../../packages/business-kit/tests/forms-data";

const out = process.argv[2] ?? "/tmp/live-business";
mkdirSync(out, { recursive: true });
const photo = readFileSync(new URL("./pictures/build-wide.jpg", import.meta.url).pathname);
const forms = (["quotation", "invoice", "letterhead", "certificate"] as const)
  .map((kind) => ({ kind, data: (DATA as any)[kind].en }));
const t0 = Date.now();
const kit = await buildBusinessKit({ identity, sheet: rawSheet, photo, forms });
console.log("files", kit.files.length, "ms", Date.now() - t0,
  "failing checks", kit.checks.filter((c) => !c.ok).length);
writeBusinessKit(kit, out + "/kit");
for (const kind of ["quotation", "invoice", "letterhead", "certificate"] as const) {
  writeFileSync(`${out}/${kind}-ar.pdf`, await renderForm({ identity, sheet,
    lang: "ar", data: (DATA as any)[kind].ar }));
  writeFileSync(`${out}/${kind}-both.pdf`, await renderForm({ identity, sheet,
    lang: "both", data: (DATA as any)[kind].en }));
}
console.log(kit.files.map((f) => f.path).join("\n"));

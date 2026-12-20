// Writes org/element-library/ui-elements.json records for the form
// elements from the real checks. Run: node --import tsx <this file>.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FORM_ELEMENTS } from "./specs";
import { verdicts } from "./verdicts";

const ROOT = join(new URL(".", import.meta.url).pathname, "../../../../..");
const FILE = join(ROOT, "org/element-library/ui-elements.json");

const { verdicts: vs, reasons } = await verdicts();
const old = JSON.parse(readFileSync(FILE, "utf8")) as { kind: string;
  records: { id: string }[] };
const mine = new Set(FORM_ELEMENTS.map((s) => `forms.${s.id}`));
const keep = old.records.filter((r) => !mine.has(r.id));
const made = new Date().toISOString().slice(0, 10);
const fresh = FORM_ELEMENTS.map((s) => ({ id: `forms.${s.id}`,
  kind: "ui-elements", family: s.family, madeBy:
  "code: packages/ui-library/src/elements/forms", path: ["code:ui-library"],
  madeAt: made,
  costUsd: 0, inputs: [], licence: "ours-never-sold",
  checks: vs[s.id] }));
writeFileSync(FILE, `${JSON.stringify({ kind: old.kind,
  records: [...keep, ...fresh] }, null, 1)}\n`);
console.log(`${fresh.length} records written; ${reasons.length} reasons`);
for (const r of reasons) console.log(" -", r);

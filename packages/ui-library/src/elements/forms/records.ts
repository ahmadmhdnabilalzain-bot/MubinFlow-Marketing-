// Writes org/element-library/ui-elements.json records for the form
// elements from the real checks. Run: node --import tsx <this file>.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FORM_ELEMENTS } from "./specs";
import { verdicts } from "./verdicts";

const ROOT = join(new URL(".", import.meta.url).pathname, "../../../../..");
const FILE = join(ROOT, "org/element-library/ui-elements.json");

const { records, reasons } = await verdicts();
const old = JSON.parse(readFileSync(FILE, "utf8")) as { kind: string;
  records: { id: string }[] };
const mine = new Set(FORM_ELEMENTS.map((s) => `forms.${s.id}`));
const keep = old.records.filter((r) => !mine.has(r.id));
writeFileSync(FILE, `${JSON.stringify({ kind: old.kind,
  records: [...keep, ...records] }, null, 1)}\n`);
console.log(`${records.length} records written; ${reasons.length} reasons`);
for (const r of reasons) console.log(" -", r);

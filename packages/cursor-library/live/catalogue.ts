// Writes catalogue.json: one row per cursor, for the editor and the
// catalogue unit.   pnpm --filter @payroll/marketing-cursor-library catalogue
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marketingCursorCatalogue } from "../src/catalogue";

const here = path.dirname(fileURLToPath(import.meta.url));
const rows = marketingCursorCatalogue();
const out = { package: "@payroll/marketing-cursor-library",
  count: rows.length, items: rows };
fs.writeFileSync(path.join(here, "../catalogue.json"),
  `${JSON.stringify(out, null, 1)}\n`);
console.log(`catalogue.json: ${rows.length} cursors`);

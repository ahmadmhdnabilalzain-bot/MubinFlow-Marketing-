// Writes packages/shader-library/catalogue.json (run: pnpm catalogue).
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marketingShaderCatalogue } from "../src/catalogue";

const here = path.dirname(fileURLToPath(import.meta.url));
const rows = marketingShaderCatalogue();
writeFileSync(path.join(here, "../catalogue.json"),
  JSON.stringify({ package: "@payroll/marketing-shader-library",
    count: rows.length,
    loopHashes: "lab/w-shader-library/loops.sha256.json",
    items: rows }, null, 1) + "\n");
console.log(`${rows.length} rows`);

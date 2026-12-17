// Writes packages/shader-library/catalogue.json (run: pnpm catalogue).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marketingShaderCatalogue } from "../src/catalogue";

const here = path.dirname(fileURLToPath(import.meta.url));
const lab = path.resolve(here, "../../../lab/w-shader-library");
const shaPath = path.join(lab, "loops.sha256.json");
const sha: Record<string, string> = existsSync(shaPath)
  ? JSON.parse(readFileSync(shaPath, "utf8")) : {};
const rows = marketingShaderCatalogue().map((r) => ({ ...r,
  loopSha256: sha[r.loop] ?? null }));
writeFileSync(path.join(here, "../catalogue.json"),
  JSON.stringify({ package: "@payroll/marketing-shader-library",
    count: rows.length, items: rows }, null, 1) + "\n");
console.log(`${rows.length} rows`);

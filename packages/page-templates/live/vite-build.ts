// Live run: the Vite export of a template written to a folder and
// built with the real Vite (from the repository's own install).
//   tsx live/vite-build.ts <template> <folder>
import fs from "node:fs";
import path from "node:path";
import { marketingTemplateExport } from "../src/index";

const [id, out] = process.argv.slice(2) as [string, string];
for (const f of marketingTemplateExport(id, { preview: true },
  "vite")) {
  const p = path.join(out, f.path);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, f.bytes ?? f.text);
}
console.log(`wrote ${id} to ${out}`);

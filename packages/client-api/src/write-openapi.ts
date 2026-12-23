// Writes docs/api/client-v1.json from the schemas.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { openapi } from "./openapi";

const file = path.resolve(import.meta.dirname,
  "../../../docs/api/client-v1.json");
mkdirSync(path.dirname(file), { recursive: true });
writeFileSync(file, `${JSON.stringify(openapi(), null, 2)}\n`);
console.log(`wrote ${file}`);

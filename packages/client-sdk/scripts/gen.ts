// Writes src/routes.gen.ts and src/api-types.gen.ts from the client
// API's OpenAPI file. Run `pnpm gen` here after `pnpm openapi` in
// packages/client-api; a test fails while they disagree.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { routesSource, typesSource, type OpenApi } from
  "../src/gen-source";

const root = path.resolve(import.meta.dirname, "..");
const doc = JSON.parse(readFileSync(path.resolve(root,
  "../../docs/api/client-v1.json"), "utf8")) as OpenApi;
writeFileSync(path.join(root, "src/routes.gen.ts"), routesSource(doc));
writeFileSync(path.join(root, "src/api-types.gen.ts"), typesSource(doc));
console.log("wrote src/routes.gen.ts and src/api-types.gen.ts");

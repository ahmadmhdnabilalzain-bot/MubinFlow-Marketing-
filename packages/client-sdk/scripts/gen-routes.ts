// Writes src/routes.gen.ts from the client API's route table, the one
// source of truth. Run `pnpm gen` here after the table changes; a
// test fails while the file and the table disagree.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { ROUTES } from "@payroll/marketing-client-api";
import { tableSource } from "../src/table-source";

const file = path.resolve(import.meta.dirname, "../src/routes.gen.ts");
writeFileSync(file, tableSource(ROUTES));
console.log(`wrote ${file}: ${ROUTES.length} routes`);

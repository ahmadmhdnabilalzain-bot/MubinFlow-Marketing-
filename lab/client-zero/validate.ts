// The contract check of one document: {envelope, body} against the
// schema of its artifact (packages/contract). Prints the paths at fault.
// Usage: node --import tsx lab/client-zero/validate.ts <doc.json>
import { readFileSync } from "node:fs";
import { marketingSchemaFor } from
  "../../packages/contract/src/marketing-registry";

const file = process.argv[2];
if (!file) throw new Error("give a document file");
const doc = JSON.parse(readFileSync(file, "utf8"));
const schema = marketingSchemaFor(doc?.envelope?.artifact);
if (!schema) throw new Error("no schema for that artifact");
const r = schema.safeParse({ envelope: doc.envelope, body: doc.body });
if (r.success) { console.log("VALID", doc.envelope.artifact,
  "v" + doc.envelope.version); }
else {
  for (const i of r.error.issues) {
    console.log("FAULT", i.path.join("."), "-", i.message.slice(0, 200));
  }
  process.exitCode = 1;
}

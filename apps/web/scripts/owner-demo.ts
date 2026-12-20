// Writes the owner's demo store (made up, fictional) into a run
// folder, for a live run: tsx scripts/owner-demo.ts <folder>. The
// application reads it when MARKETING_OWNER_FIXTURE names the file.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { demoStore } from "../tests/owner-demo-store";

export const fixtureFile = (folder: string) =>
  path.join(folder, "owner-demo-store.json");

const folder = process.argv[2];
if (!folder) throw new Error("Usage: tsx scripts/owner-demo.ts <folder>");
mkdirSync(folder, { recursive: true });
writeFileSync(fixtureFile(folder), JSON.stringify(demoStore(), null, 1));
console.log(fixtureFile(folder));

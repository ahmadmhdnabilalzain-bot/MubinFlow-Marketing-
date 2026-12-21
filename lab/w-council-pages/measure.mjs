// What a council seat receives: the packet it pages through
// artifact_read, and the door text in its system prompt. Prints sizes,
// hashes and the overlap (shared 200-character shingles).
// Run: node --import tsx lab/w-council-pages/measure.mjs
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..");
const job = "INT-council-pages";
const { councilInput } = await import(
  `${repo}/tools/lib/visual-flow-council.mjs`);
const order = JSON.parse(fs.readFileSync(path.join(repo, "jobs",
  "mubinflow-ae-site", "order.json"), "utf8"));
const input = await councilInput(order, { "job-number": job,
  screens: path.join(repo, "lab/w-site-mubinflow/council/screens.json") });
const prompts = await import(`${repo}/packages/marketing/src/marketing/`
  + "services/council-prompts.ts");
const contract = await import(`${repo}/packages/contract/src/index.ts`);
const member = await import(`${repo}/packages/runner/src/council-member.ts`);
const { assemble } = await import(`${repo}/tools/lib/model-door.mjs`);
const kept = contract.marketingBrandKept(input.brandSource, undefined);
const prompt = prompts.brainstormPrompt(input, kept, true);
const { data } = member.split(prompt);
const packet = `${prompts.COUNCIL_SYSTEM}\n\n${data}`;
const k = assemble("creative-director", repo, { service: "website",
  query: "x" });
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex")
  .slice(0, 16);
const prefix = k.prefix;
const shingles = new Set();
for (let i = 0; i + 200 <= prefix.length; i += 50) {
  shingles.add(prefix.slice(i, i + 200));
}
let shared = 0;
for (let i = 0; i + 200 <= packet.length; i += 50) {
  if (prefix.includes(packet.slice(i, i + 200))) shared++;
}
console.log(JSON.stringify({ packetChars: packet.length,
  pages: member.pages(packet).length, councilSystemChars:
  prompts.COUNCIL_SYSTEM.length, dataChars: data.length,
  promptChars: prompt.length, doorPrefixChars: prefix.length,
  doorTailChars: (k.tail ?? "").length, prefixSha: sha(prefix),
  packetSha: sha(packet), packetWindowsInPrefix: shared,
  packetInPrefix: prefix.includes(packet.slice(0, 500)) }));
